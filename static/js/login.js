let send = document.querySelector('.send')
send.addEventListener('click',()=>{
    let nome = document.querySelector('.email').value
    let senha = document.querySelector('.senha').value
    if(!senha || !nome){
        let resul = document.querySelector('.resul')
        resul.innerHTML = 'Preencha bem os campos!'
        return
    }
    const user = {
        nome : nome,
        senha :senha
    }
    fetch('/login',{
        method :"POST",
        headers :{
            'Content-Type':"application/json"
        },
        body:JSON.stringify(user)
    })
    .then(resp => resp.json())
    .then(data =>{
        if (data.status=== 'ok'){
            window.location.href = data.link
        }
        console.log(data.status)
        console.log(data.message)
        document.querySelector('.resul').innerHTML =`${data.message}`
        setTimeout(() => {
            document.querySelector('.resul').innerHTML =``
        }, 3000);
    })
    .catch(error =>{
        console.log('Erro: ',error)
        document.querySelector('.resul').innerHTML = "Erro na conexão. Tente novamente."
    })
})