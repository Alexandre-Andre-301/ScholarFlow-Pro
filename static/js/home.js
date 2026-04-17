async function carregarHome() {
    const res = await fetch('/home/api')
    const data = await res.json()
    console.log(data)
    let tela = document.querySelector('.root')

    if (data.status !== 'ok') {
        tela.innerHTML = "<div class='p-10 text-center bg-red-50 rounded-xl text-red-500'>Erro ao carregar dados do servidor.</div>"
        return
    }
    document.querySelector('.nome').innerHTML = data.nome
    const nome_usuario = data.nome
    document.querySelector('.pl').innerHTML = nome_usuario[0]
    tela.innerHTML = `
        <section class="mb-10">
            <h2 class="text-4xl font-extrabold text-[#2d3337] mb-2 tracking-tight">Olá, ${data.nome} 👋</h2>
            <p class="text-gray-500 text-lg">Bem-vindo ao seu resumo acadêmico</p>
        </section>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:scale-[1.02] transition-all duration-300">
                <p class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Média Geral</p>
                <div class="flex items-end gap-2">
                    <span class="text-5xl font-extrabold text-[#494adb] leading-none media">--</span>
                    <span class="text-sm text-gray-400 font-medium mb-1">/ 20</span>
                </div>
            </div>

            <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:scale-[1.02] transition-all duration-300">
                <p class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Disciplinas</p>
                <div class="flex items-end gap-2">
                    <span class="text-5xl font-extrabold text-[#2d3337] leading-none" id="totalDisciplinas">--</span>
                    <span class="text-sm text-gray-400 font-medium mb-1">Ativas</span>
                </div>
            </div>

            <div class="bg-gradient-to-br from-[#494adb] to-[#6265f5] p-8 rounded-2xl shadow-sm hover:scale-[1.02] transition-all duration-300 text-white">
                <p class="text-xs font-bold uppercase tracking-widest opacity-70 mb-4">Status Atual</p>
                <div class="flex items-center gap-3">
                    <span class="material-symbols-outlined text-4xl">verified_user</span>
                    <span class="text-3xl font-extrabold leading-none estado">--</span>
                </div>
            </div>
        </div>

        <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold">Minhas Disciplinas</h3>
            <a href="/disciplinas" class="text-sm font-semibold text-[#494adb] hover:underline">Ver todas</a>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="listaDisciplinas">
            <p class="text-gray-400 col-span-full">Carregando disciplinas...</p>
        </div>
    `

    carregarDisciplinas()
}

async function carregarDisciplinas() {
    // 1. Busca as disciplinas
    const resDisc = await fetch('/disciplinas/api');
    const dataDisc = await resDisc.json();

    // 2. Busca as médias das disciplinas
    const resMedias = await fetch('/disciplinas/medias/api');
    const dataMedias = await resMedias.json();
    const mediasMap = dataMedias.medias || {};

    let lista = document.getElementById('listaDisciplinas');

    if (dataDisc.status !== 'ok' || dataDisc.disciplinas.length === 0) {
        lista.innerHTML = `
            <div class="col-span-full p-10 bg-white rounded-2xl border-2 border-dashed border-gray-200 text-center">
                <p class="text-gray-400">Nenhuma disciplina cadastrada ainda.</p>
            </div>`;
        return;
    }

    document.getElementById('totalDisciplinas').innerText = dataDisc.disciplinas.length;
    lista.innerHTML = "";

    dataDisc.disciplinas.forEach(disc => {
        // Pega a média do mapa ou define 0 se não houver notas
        const media = mediasMap[disc] || 0;
        // Calcula a porcentagem baseada em 20 valores
        const porcentagem = (media / 20) * 100;
        
        // Define a cor da barra baseada na nota
        let corBarra = "bg-indigo-500";
        if (media < 9.5) corBarra = "bg-red-500";
        else if (media >= 14) corBarra = "bg-green-500";

        lista.innerHTML += `
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
                <div class="flex justify-between items-start mb-6">
                    <div class="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Ativa</div>
                    <span class="text-2xl font-bold ${media > 0 ? 'text-indigo-600' : 'text-gray-300'} transition-colors">
                        ${media > 0 ? media : '--'}
                    </span>
                </div>
                <h4 class="text-lg font-bold text-[#2d3337] mb-4 leading-snug">${disc}</h4>
                <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div class="${corBarra} h-full rounded-full transition-all duration-1000" 
                         style="width: ${porcentagem}%"></div>
                </div>
                <div class="flex justify-between mt-2">
                    <p class="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Desempenho</p>
                    <p class="text-[10px] text-gray-400 font-bold">${Math.round(porcentagem)}%</p>
                </div>
            </div>
        `;
    });

    // Card de "Adicionar"
    lista.innerHTML += `
        <a href="/disciplinas" 
           class="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-6 text-gray-400 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all">
            <span class="material-symbols-outlined text-3xl mb-2">add_circle</span>
            <p class="font-bold text-sm">Nova Disciplina</p>
        </a>`;
}
async function CarregarMediaGeral() {
    const res = await fetch('/notas/api')
    const data = await res.json()
    if(data.status !=="ok"){
        return
    }
    console.log(data.media)
    document.querySelector('.media').innerHTML = data.media
    document.querySelector('.estado').innerHTML= data.estado
}
// Inicializa a página
carregarHome()
CarregarMediaGeral()