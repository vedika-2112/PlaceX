```javascript
let roleButtons = document.querySelectorAll(".role-btn");

roleButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        roleButtons.forEach(function(btn) {
            btn.style.backgroundColor = "#e9eef8";
            btn.style.color = "#17243a";
        });

        button.style.backgroundColor = "#1457df";
        button.style.color = "white";

        document.getElementById("role").value = button.dataset.role;

    });

});


let searchBox = document.getElementById("jobSearch");

if (searchBox) {

    searchBox.addEventListener("input", function() {

        let searchValue = searchBox.value.toLowerCase();

        let tableRows = document.querySelectorAll("#jobsTable tbody tr");

        tableRows.forEach(function(row) {

            let jobName = row.innerText.toLowerCase();

            if (jobName.includes(searchValue)) {
                row.style.display = "";
            } 
            else {
                row.style.display = "none";
            }

        });

    });

}


let eligibilityButton = document.getElementById("checkEligibility");

if (eligibilityButton) {

    eligibilityButton.addEventListener("click", function() {

        let result = document.getElementById("eligibilityResult");

        result.scrollIntoView({
            behavior: "smooth"
        });

    });

}


let saveButton = document.getElementById("saveResume");

if (saveButton) {

    saveButton.addEventListener("click", function() {

        let studentName = document.getElementById("rname").value;

        let studentEmail = document.getElementById("remail").value;

        document.getElementById("previewName").textContent = studentName;

        document.getElementById("previewEmail").textContent = studentEmail;

        alert("Resume Preview Updated Successfully!");

    });

}
```