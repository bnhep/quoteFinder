//event listeners
let authorLinks = document.querySelectorAll("a.author-link");

for (let authorLink of authorLinks) { 
    authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {

    var myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();
    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
     console.log(data);

    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `<h1> ${data[0].firstName}
                                 ${data[0].lastName} </h1>`;
    
    authorInfo.innerHTML += `<img src="${data[0].portrait}" width="200"> <br><br>`;

    authorInfo.innerHTML += `<span><strong>Date of Birth: </strong>${data[0].dob}</span><br>  
                             <span><strong>Date of Death: </strong>${data[0].dod}</span><br>
                             <span><strong>Sex: </strong>${data[0].sex}</span><br>
                             <span><strong>Country: </strong>${data[0].country}</span><br>
                             <span><strong>Profession: </strong>${data[0].profession}</span><br>
                             <span><strong>Biography: </strong>${data[0].biography}</span><br>`;
}