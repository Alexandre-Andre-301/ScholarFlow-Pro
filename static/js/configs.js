let tela = document.querySelector('.root');

tela.innerHTML = `
    <div class="max-w-4xl mx-auto">
        <section class="mb-10">
            <h2 class="text-3xl font-extrabold text-[#2d3337] tracking-tight font-manrope">Configurações do Perfil</h2>
            <p class="text-slate-500">Gerencie suas informações e segurança da conta.</p>
        </section>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div class="lg:col-span-2 space-y-6">
                <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h3 class="text-lg font-bold mb-6 font-manrope">Informações Pessoais</h3>
                    
                    <div class="space-y-4 form">
                        <div>
                            <label class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Classe / Nível Acadêmico</label>
                            <select class="class w-full mt-1 bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all">
                                <option value="">Selecione</option>
                                <option value="Ensino Secundario">Ensino Secundário</option>
                                <option value="Ensino Medio">Ensino Médio</option>
                                <option value="Ensino Universitario">Ensino Universitário</option>
                            </select>
                        </div>

                        <div>
                            <label class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Nome Completo</label>
                            <input type="text" placeholder="Seu nome" class="nome w-full mt-1 bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all">
                        </div>

                        <div>
                            <label class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">E-mail Institucional</label>
                            <input type="email" placeholder="email@exemplo.com" class="email w-full mt-1 bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all">
                        </div>

                        <div>
                            <label class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Nova Senha</label>
                            <input type="password" placeholder="••••••••" class="senha w-full mt-1 bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all">
                        </div>

                        <div class="pt-4 border-t border-gray-50 mt-6">
                            <p class="text-[11px] text-slate-400 mb-4 italic">Deixe em branco os campos que deseja manter.</p>
                            <button class="send w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-indigo-200">
                                Actualizar Dados
                            </button>
                            <p class="resul mt-3 text-center text-sm font-medium"></p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="space-y-6">
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 class="text-sm font-bold mb-4 font-manrope">Status da Conta</h3>
                    <div class="flex items-center gap-3 p-3 bg-green-50 rounded-xl text-green-700">
                        <span class="material-symbols-outlined text-sm">check_circle</span>
                        <span class="text-xs font-bold uppercase tracking-tighter">Perfil Verificado</span>
                    </div>
                </div>

                <div class="p-6 border-2 border-dashed border-red-100 rounded-2xl bg-red-50/30 danger-zone">
                    <h3 class="text-xs font-bold text-red-500 uppercase tracking-widest mb-4">Zona de Risco</h3>
                    <p class="text-[10px] text-slate-400 mb-4 leading-relaxed">
                        Ao apagar sua conta, todos os seus dados de notas e disciplinas serão removidos permanentemente.
                    </p>
                    <button class="delete w-full flex items-center justify-center gap-2 text-sm font-bold text-red-500 hover:text-red-700 transition-colors py-2">
                        <span class="material-symbols-outlined text-lg">delete_forever</span>
                        Eliminar Conta
                    </button>
                </div>
            </div>
        </div>
    </div>
`
let btn = document.querySelector('.send')
btn.addEventListener('click',()=>{
    let nome = document.querySelector('.nome').value
    let classe = document.querySelector('.class').value
    let email = document.querySelector('.email').value
    let senha = document.querySelector('.senha').value
    let resul = document.querySelector('.resul')
    if(!nome && !classe && !email && !senha){
        return
    }
    
    const user = {
        nome: nome,
        classe : classe,
        email : email,
        senha: senha
    }

    resul.innerHTML = "Processando..."
    resul.className = "resul mt-3 text-center text-sm font-medium text-indigo-600"

    fetch('/configuracoes',{
        method:'POST',
        headers:{
            'Content-Type':"application/json"
        },
        body:JSON.stringify(user)
    })
    .then(resp => resp.json())
    .then(data=>{
        if(data.status !=="ok"){
            resul.innerHTML = "Erro ao atualizar. Tente novamente!"
            resul.className = "resul mt-3 text-center text-sm font-medium text-red-500"
            return
        }
        resul.innerHTML = "Dados atualizados! Redirecionando..."
        resul.className = "resul mt-3 text-center text-sm font-medium text-green-600"
        setTimeout(() => { window.location.href = "/login" }, 1500);
    })
})

let delet = document.querySelector('.delete')
delet.addEventListener('click',()=>{
    if(confirm("Tem certeza que deseja apagar sua conta? Esta ação é irreversível.")){
        fetch('/delete/api',{
            method: "DELETE"
        })
        .then(resp=> resp.json())
        .then(data=>{
            if (data.status === "ok"){
                window.location.href = data.link
            }
            document.querySelector('.resul').innerHTML = data.message
        })
    }
})