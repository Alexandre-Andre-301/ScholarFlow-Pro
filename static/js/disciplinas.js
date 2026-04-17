async function CarregarDisciplinas() {
    const res = await fetch('/disciplinas/api')
    const resp = await res.json()
    console.log(resp)
    let tela = document.querySelector('.root')

    //  Estrutura Principal
    tela.innerHTML = `
        <div class="flex justify-between items-end mb-10">
            <div>
                <h2 class="text-4xl font-extrabold text-[#2d3337] tracking-tight">Grade Curricular</h2>
                <p class="text-gray-500 mt-2 font-medium">Acompanhe seu desempenho acadêmico e progresso.</p>
            </div>
            <button class="add bg-[#494adb] text-white px-6 py-3 rounded-xl flex items-center gap-2 font-semibold hover:opacity-90 transition-all shadow-lg shadow-indigo-200">
                <span class="material-symbols-outlined">add</span>
                Adicionar Disciplina
            </button>
        </div>

        <div class="lista grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10"></div>
        <div class="form max-w-md"></div>
    `

    const lista = document.querySelector('.lista')
    
    if (resp.status === "ok" && resp.disciplinas.length > 0) {
        resp.disciplinas.forEach(disc => {
            // Criando o elemento para não perder o evento de clique
            const card = document.createElement('div')
            card.className = "group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all relative overflow-hidden cursor-pointer"
            card.innerHTML = `
                <div class="relative z-10">
                    <div class="flex justify-between items-start mb-4">
                        <span class="text-[10px] font-bold tracking-widest text-indigo-500 uppercase">DISCIPLINA</span>
                        <span class="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Ativa</span>
                    </div>
                    <h4 class="text-xl font-bold text-[#2d3337] leading-tight mb-4">${disc}</h4>
                    <div class="flex items-center text-indigo-600 font-semibold text-sm">
                        Ver detalhes <span class="material-symbols-outlined text-sm ml-1">chevron_right</span>
                    </div>
                </div>
            `
            // Funcionalidade de Detalhes
            card.onclick = () => VerDetalhes(disc)
            lista.appendChild(card)
        })
    } else {
        lista.innerHTML = `
            <div class="col-span-full p-10 bg-white rounded-2xl border-2 border-dashed border-gray-200 text-center">
                <p class="text-gray-400">Nenhuma disciplina encontrada no seu sistema.</p>
            </div>
        `
    }

    document.querySelector('.add').addEventListener('click', mostrarFormulario)
}

function mostrarFormulario() {
    const form = document.querySelector('.form')
    form.innerHTML = `
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mt-6 animate-in slide-in-from-top duration-300">
            <h3 class="text-lg font-bold mb-4">Nova Disciplina</h3>
            <label class="block text-xs font-bold text-gray-400 uppercase mb-1">Nome da Matéria</label>
            <input type="text" class="disciplina w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all mb-2" placeholder="Ex: Gestão de Sistemas">
            <p class="resul text-xs mb-4 min-h-[1rem]"></p>
            <div class="flex gap-2">
                <button class="send bg-[#494adb] text-white px-6 py-2 rounded-lg font-bold hover:opacity-90 transition-all">Salvar</button>
                <button onclick="document.querySelector('.form').innerHTML=''" class="text-gray-400 px-4 py-2 text-sm">Cancelar</button>
            </div>
        </div>
    `
    document.querySelector('.send').addEventListener('click', enviarDisciplina)
}

function enviarDisciplina() {
    const disciplina = document.querySelector('.disciplina').value.trim()
    const resul = document.querySelector('.resul')

    if (!disciplina) {
        resul.className = "resul text-xs mb-4 text-red-500"
        resul.innerHTML = "⚠️ Insira o nome da disciplina"
        return
    }

    fetch('/disciplinas', {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disc: disciplina })
    })
    .then(resp => resp.json())
    .then(data => {
        if (data.status === "ok") {
            resul.className = "resul text-xs mb-4 text-green-500"
            resul.innerHTML = "✅ Adicionada com sucesso!"
            setTimeout(CarregarDisciplinas, 1000)
        } else {
            resul.className = "resul text-xs mb-4 text-red-500"
            resul.innerHTML = data.message
        }
    })
}

// --- NOVA FUNCIONALIDADE: VER DETALHES ---
function VerDetalhes(nome) {
    let tela = document.querySelector('.root')
    VerMediaDisciplina(nome)
    
    tela.innerHTML = `
        <div class="animate-in fade-in slide-in-from-right-4 duration-500">
            <button onclick="CarregarDisciplinas()" class="flex items-center text-gray-500 hover:text-[#494adb] mb-8 font-semibold transition-all">
                <span class="material-symbols-outlined mr-1">arrow_back</span> Voltar
            </button>

            <div class="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 max-w-4xl">
                <div class="flex justify-between items-start mb-10">
                    <div>
                        <h2 class="text-3xl font-black text-[#2d3337] tracking-tight">${nome}</h2>
                        <p class="text-gray-400">Gerenciamento de Notas e Status</p>
                    </div>
                    <button onclick="EliminarDisciplina('${nome}')" class="bg-red-50 text-red-500 p-3 rounded-2xl hover:bg-red-500 hover:text-white transition-all">
                        <span class="material-symbols-outlined">delete</span>
                    </button>
                </div>

                <div class="grid md:grid-cols-2 gap-8">
                    <div class="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                        <label class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Adicionar Nota</label>
                        <div class="flex gap-2">
                            <input type="number" step="0.1" class="nota-val w-full p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500" placeholder="0.0">
                            <button onclick="SalvarNota('${nome}')" class="bg-[#494adb] text-white px-6 rounded-xl font-bold">Lançar</button>
                        </div>
                        <p class="resul-nota text-[10px] mt-2"></p>
                    </div>
                    
                    <div class="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex flex-col justify-center">
                        <span class="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Média da Disciplina</span>
                        <span class="text-4xl font-black text-indigo-600 media">--</span>
                    </div>
                </div>
            </div>
        </div>
    `
}

// Suporte para accao de eliminar uma disciplina
function EliminarDisciplina(nome) {
    if(confirm(`Deseja apagar permanentemente ${nome}?`)) {
        fetch('/disciplinas/deletar', {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({nome: nome})
        })
        .then(res => res.json())
        .then(data => {
            if(data.status === "ok") {
                // Se apagou no banco, volta para a lista
                CarregarDisciplinas()
            } else {
                alert("Erro: " + data.message)
            }
        })
        .catch(err => console.error("Erro na requisição:", err))
    }
}

function SalvarNota(nome) {
    let nota = document.querySelector('.nota-val').value
    const resul = document.querySelector('.resul-nota')
    const dados= {
        nota: nota,
        nome: nome
    }
    if(!nota) {
        resul.className = "resul-nota text-[10px] mt-2 text-red-500"
        resul.innerHTML = "Insira uma nota válida."
        return
    }
    
    // Aqui  o fetch para salvar a nota no  banco
    fetch('/notas/api',{
        method:"POST",
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify(dados)
    })
        .then(resp=> resp.json())
        .then(data=>{
            if(data.status ==='ok'){
                resul.className = "resul-nota text-[10px] mt-2 text-green-500"
                resul.innerHTML = data.message
                console.log(data)
                VerMediaDisciplina(nome)
            }
            resul.innerHTML = data.message
            setTimeout(() => {
                resul.innerHTML = ''
            }, 2000);
        })
    
    
}
function VerMediaDisciplina(nome_disciplina) {
    fetch('/nota/api',{
        method:"POST",
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify(nome_disciplina)
    }) 
        .then(resp=> resp.json())
        .then(data=>{
            if(data.media !== undefined){
                document.querySelector('.media').innerHTML= data.media
            }
            
        })
}
CarregarDisciplinas()