let enviar = document.querySelector('.send')
enviar.addEventListener('click',()=>{
    let nome = document.querySelector('.nome').value
    let email = document.querySelector('.email').value  
    let classe = document.querySelector('.class').value
    let senha = document.querySelector('.senha').value
    let genero = document.querySelector('.gender').value
    let resul = document.querySelector('.resul')
    if (!nome || !email ||!senha || !classe){
        resul.innerHTML= "Preencha bem todos os Campos!"
    }
    let pessoa = {
        nome: nome,
        email : email,
        classe : classe,
        genero : genero,
        senha : senha
    }
    fetch('/cadastro',{
        method:"POST",
        headers:{
            'Content-Type':"application/json"
        },
        body:JSON.stringify(pessoa)
    })
        .then(resp => resp.json())
        .then(data =>{
            console.log(data.status)
            console.log(data.message)
            if (data.status ==="ok"){
                window.location.href = data.link
            }
            if (data.message === "UNIQUE constraint failed: usuarios.email"){
                resul.innerHTML = "E-mail Invalido. Tente outro!"
                setTimeout(() => {
                    resul.innerHTML = ""
                }, 3000);
            }
            
        })
        .catch(error =>{
            console.log("Error",error)
            resul.innerHTML= "Erro na conexão. Tente novamente."
        })
})