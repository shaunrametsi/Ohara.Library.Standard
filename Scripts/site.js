// Please see documentation at https://docs.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

console.log("page loaded");

function onEditRowClick(element, postBackUrl) {
    var elementId = element.id;
    var row = $(element).closest('tr')[0];
    var header = $(element).closest("tr").closest("tbody").closest("table").find("thead").children("tr:first")[0];
    disableAllEdits(elementId);
    let edtElems = document.getElementsByName("edit_" + elementId);
    let selElems = document.getElementsByName("select_" + elementId);
    let rowIsBeingSaved = false;

    let isCheckBox = $(element).attr('type') == 'checkbox';
    if (isCheckBox) { //The element that caused this event is an "always on"" check box.
        saveAlwaysOnCheckBoxValues(elementId);
        rowIsBeingSaved = true;
    }
    else { //The element that caused the postback is not an always on check box.
        for (var i = 0; i < edtElems.length; i += 1) { //This will go through all the edit texts in the row read through them.
            let editElement = edtElems[i];
            let selectElement = selElems[i];
            if (editElement.style.display === '') { //Row is being saved because the edit text is visible.
                saveEditElementValues(editElement, selectElement);
                saveAlwaysOnCheckBoxValues(elementId); //Even though the element the triggered this event is not an "always on" check box the row could contain "always on" check boxes. So we need to go through any "always on" checkboxes and set their values from the checked attribute.
                rowIsBeingSaved = true;
            }
            else { //Entering into edit mode because the edit text is not currently visible.
                editElement.style.display = ''; //Shows the edit text to be able to edit.
                selectElement.style.display = 'none'; //Hides the row from being selected.
                $(editElement).keypress(function (event) {
                    if (event.which == 13) { //If the user presses ENTER key on the edit, it needs to run this function again save the details before returning to readonly mode.
                        onEditRowClick(element, postBackUrl); //Runs this current method again, which will see that we're in edit mode and perform the save of the entity.
                        return true; //Must continue with default behavior after this.
                    }
                });
                $(editElement).keyup(function (e) {
                    if (e.which == 27) { //Escape key pressed. Only works when hooking onto the keyup event, not the keypress event.
                        makeGridRowsPostForm();
                        postFormDetails(); //Postback the form without saving the values.
                        rowIsBeingSaved = false;
                    }
                });
            }
        }
    }
    if (rowIsBeingSaved) {
        makeGridRowsPostForm();
        saveEntity(elementId, row, header, postBackUrl);
    }
};

function saveAlwaysOnCheckBoxValues(elementId) {
    let chkElems = document.getElementsByName("chk_" + elementId);
    for (var i = 0; i < chkElems.length; i += 1) {
        let chk = chkElems[i];
        if ($(chk).is(':checkbox')) { //This is a regular checkbox that is not an "always on" check box.
            $(chk).attr("value", chk.checked); //If it's a check box take the value of the check box and copy it to the value attribute to save it to the row.
        }
        else { //If it's an edit text, take the value of the edit text and copy it to the value attribute to save it to the row.
            $(chk).attr("value", chk.value);
        }
    }
}

function saveCheckBoxValues(elementId) {
    let chkElems = document.getElementsByName(elementId);
    let result = false;
    for (var i = 0; i < chkElems.length; i += 1) {
        let chk = chkElems[i];
        if ($(chk).is(':checkbox')) { //This is a regular checkbox that is not an "always on" check box.
            $(chk).attr("value", chk.checked); //If it's a check box take the value of the check box and copy it to the value attribute to save it to the row.
            result = chk.checked;
        }
        else { //If it's an edit text, take the value of the edit text and copy it to the value attribute to save it to the row.
            $(chk).attr("value", chk.value);
            result = chk.value;
        }
    }
    return result;
}

function saveEditElementValues(editElement, selectElement) {
    editElement.style.display = 'none'; //Hides the edit text.
    selectElement.style.display = ''; //Shows the select field to field to make it selectable.
    if ($(editElement).is(':checkbox')) {
        $(editElement).attr("value", editElement.checked); //If it's a check box take the value of the check box and copy it to the value attribute to save it to the row.
    }
    else { //If it's an edit text, take the value of the edit text and copy it to the value attribute to save it to the row.
        $(editElement).attr("value", editElement.value);
    }
}
function setInlineEditDropDown(ddlClassName, viewbagList) {
    let elements = document.getElementsByClassName(ddlClassName);
    for (let index = 0; index < elements.length; ++index) {
        let element = elements[index];
        element.style.padding = '5px';
        removeOptions(element);
        for (var i = 0; i < viewbagList.length; i += 1) {
            let opt = new Option(viewbagList[i].text);
            opt.selected = viewbagList[i].text === element.getAttribute('value');
            element.add(opt);
        }
    }
}

function saveEntity(id, row, header, postBackUrl) {
    var row = {
        "Id": id,
        "Data": $(row).html(),
        "Headers": $(header).html()
    };
    $.ajax({
        type: "POST",
        url: postBackUrl,
        data: JSON.stringify(row),
        contentType: "application/json; charset=utf-8",
        success: function (data) {
            if (data.success) {
                makeGridRowsPostForm();
                postFormDetails();
                /*location.reload();*/
            } else {
                alert(data.errorMsg);
                postFormDetails();
            }
        }
    });
}

function onChangeSequence(id, direction, postBackUrl) {
    var seqChange = {
        "Id": id,
        "Direction": direction
    };
    $.ajax({
        type: "POST",
        url: postBackUrl,
        data: JSON.stringify(seqChange),
        contentType: "application/json; charset=utf-8",
        success: function (data) {
            if (data.success) {
                makeGridRowsPostForm();
                postFormDetails();
                /*location.reload();*/
            } else {
                alert(data.errorMsg);
                postFormDetails();
            }
        }
    });
}

//Posts to a urls and then posts form details to refresh the data.
function postToUrlAndRefresh(postBackUrl) {
    $.ajax({
        type: "POST",
        url: postBackUrl,
        data: "",
        contentType: "application/json; charset=utf-8",
        success: function (data) {
            if (data.success) {
                makeGridRowsPostForm();
                postFormDetails();
                /*location.reload();*/
            } else {
                alert(data.errorMsg);
                postFormDetails();
            }
        }
    });
}

function postFormDetails() {
    $('form#frmDetails').trigger('submit');
}

function disableAllEdits(id) {
    var allEdt = document.querySelectorAll("[name^=edit_]")
    var allSel = document.querySelectorAll("[name^=select_]")
    for (var i = 0; i < allEdt.length; i += 1) {
        let edt = allEdt[i];
        let sel = allSel[i];
        if (edt.name !== 'edit_' + id) {
            edt.style.display = 'none';
            sel.style.display = '';
        }
    }
}

function removeOptions(selectElement) {
    var i, L = selectElement.options.length - 1;
    for (i = L; i >= 0; i--) {
        selectElement.remove(i);
    }

}