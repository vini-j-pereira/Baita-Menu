$(document).ready(function() {
    cardapio.eventos.init();
});

let cardapio = {};

let MEU_CARRINHO = [];

let MEU_ENDERECO = null;

let VALOR_CARRINHO = 0;

let VALOR_ENTREGA = 5;

let CELULAR_EMPRESA = '5548999461269';

let PRODUTO_DETALHES_ATUAL = null;

let QUANTIDADE_DETALHES = 1;

cardapio.eventos = {

    init: () => {
        cardapio.metodos.obterItensCardapio();
        cardapio.metodos.carregarBotaoReserva();
        cardapio.metodos.carregarBotaoLigar();
        cardapio.metodos.carregarBotaoWhats();
        cardapio.metodos.carregarBotaoWhastFooter();
    }

}


cardapio.metodos = {
    //obtem a lista de intens do cardápio.
    obterItensCardapio: (categoria = 'burgers', vermais = false) => {

        let filtro = MENU[categoria];
        console.log(filtro)

        if(!vermais) {
            $("#itensCardapio").html('')
            $("#btnVerMais").removeClass('hidden');
        }

        

        $.each(filtro, (i, e) => {

            let temp = cardapio.templetes.item.replace(/\${img}/g, e.img)
            .replace(/\${name}/g, e.name)
            .replace(/\${price}/g, e.price.toFixed(2).replace('.' , ','))
            .replace(/\${id}/g, e.id)

            // botão ver mais clicado (12 itens)
            if(vermais && i >= 8 && i < 12) {
                $("#itensCardapio").append(temp)
            }

            // paginação inicial (8 itens)
            if(!vermais && i < 8) {
                $("#itensCardapio").append(temp)
            }

            

        })

        //remove o active
        $(".container-menu a").removeClass('active');

        //seta o menu para active
        $("#menu-" + categoria).addClass('active');


    },
    //clique botão ver mais
    verMais: () => {

        let ativo = $(".container-menu a.active").attr('id').split('menu-')[1]; // uso do split [menu-]=0 / [burgers]=1
        cardapio.metodos.obterItensCardapio(ativo , true);

        $("#btnVerMais").addClass('hidden');

    },

    diminuirQuantidade: (id) => {

        let qntdAtual = parseInt($("#qntd-" + id).text());

        if(qntdAtual > 0){
            $("#qntd-" + id).text(qntdAtual - 1)
        }

    },

    aumentarQuantidade: (id) => {

        let qntdAtual = parseInt($("#qntd-" + id).text());
        $("#qntd-" + id).text(qntdAtual + 1)
    },

    adicionarAoCarrinho: (id) => {

        let qntdAtual = parseInt($("#qntd-" + id).text());
        
        if(qntdAtual > 0) {

            let categoria = $(".container-menu a.active").attr('id').split('menu-')[1];

            let filtro = MENU[categoria];

            let item = $.grep(filtro, (e, i) => { return e.id == id });

            if(item.length > 0) {

                let existe = $.grep(MEU_CARRINHO, (elem, index) => { return elem.id == id} );

                if(existe.length > 0) {

                    let objIndex = MEU_CARRINHO.findIndex((obj => obj.id == id));
                    MEU_CARRINHO[objIndex].qntd = MEU_CARRINHO[objIndex].qntd + qntdAtual;

                }
                else{

                    item[0].qntd = qntdAtual;
                    MEU_CARRINHO.push(item[0]);
                }

                cardapio.metodos.mensagem('Item adicionado ao carrinho!', 'green');
                $("#qntd-" + id).text(0);

                cardapio.metodos.atualizarBadgeTotal();

                

            }

        }

    },

    atualizarBadgeTotal: () => {
        let total = 0;

        $.each(MEU_CARRINHO, (i , e) => {
            total += e.qntd
        });

        if( total > 0) {
           $(".botao-carrinho").removeClass('hidden'); 
           $(".container-total-carrinho").removeClass('hidden'); 
        }
        else{
            $(".botao-carrinho").addClass('hidden');
            $(".container-total-carrinho").removeClass('hidden'); 
        }

        $(".badge-total-carrinho").html(total);
    },

    abrirCarrinho: (abrir) => {
        
        if(abrir) {
            $("#modalCarrinho").removeClass('hidden');
            cardapio.metodos.carregarCarrinho();
        }
        else{
            $("#modalCarrinho").addClass('hidden'); 
        }
    },

    carregarEtapa: (etapa) => {

        if( etapa == 1) {
            $("#lblTituloEtapa").text('Seu carrinho:');
            $("#itensCarrinho").removeClass('hidden');
            $("#localEntrega").addClass('hidden');
            $("#resumoCarrinho").addClass('hidden');

            $(".etapa").removeClass('active');
            $(".etapa1").addClass('active');

            $("#btnEtapaPedido").removeClass('hidden');
            $("#btnEtapaEndereco").addClass('hidden');
            $("#btnEtapaResumo").addClass('hidden');
            $("#btnVoltar").addClass('hidden');
        
           

        }

        if( etapa == 2 ) {
            $("#lblTituloEtapa").text('Endereço de entrega:');
            $("#itensCarrinho").addClass('hidden');
            $("#localEntrega").removeClass('hidden');
            $("#resumoCarrinho").addClass('hidden');

            $(".etapa").removeClass('active');
            $(".etapa1").addClass('active');
            $(".etapa2").addClass('active');

            $("#btnEtapaPedido").addClass('hidden');
            $("#btnEtapaEndereco").removeClass('hidden');
            $("#btnEtapaResumo").addClass('hidden');
            $("#btnVoltar").removeClass('hidden');
        }

        if( etapa == 3) {
            $("#lblTituloEtapa").text('Resumo do pedido:');
            $("#itensCarrinho").addClass('hidden');
            $("#localEntrega").addClass('hidden');
            $("#resumoCarrinho").removeClass('hidden');

            $(".etapa").removeClass('active');
            $(".etapa1").addClass('active');
            $(".etapa2").addClass('active');
            $(".etapa3").addClass('active');

            $("#btnEtapaPedido").addClass('hidden');
            $("#btnEtapaEndereco").addClass('hidden');
            $("#btnEtapaResumo").removeClass('hidden');
            $("#btnVoltar").removeClass('hidden');
        }

    },

    voltarEtapa: () => {

        let etapa = $(".etapa.active").length;
        cardapio.metodos.carregarEtapa(etapa - 1);
    },

    carregarCarrinho: () => {

        cardapio.metodos.carregarEtapa(1);

        if(MEU_CARRINHO.length > 0) {

            $("#itensCarrinho").html('');

            $.each(MEU_CARRINHO, (i , e) => {

                let temp = cardapio.templetes.itemCarrinho.replace(/\${img}/g, e.img)
                .replace(/\${name}/g, e.name)
                .replace(/\${price}/g, e.price.toFixed(2).replace('.' , ','))
                .replace(/\${id}/g, e.id)
                .replace(/\${qntd}/g, e.qntd)

                $("#itensCarrinho").append(temp);

                if((i + 1) == MEU_CARRINHO.length) {
                    cardapio.metodos.carregarValores();
                }

            })


        }
        else{

            $("#itensCarrinho").html('<p class="carrinho-cazio"><i class="fa fa-shopping-bag"></i>Seu Carrinho está vazio.</p>');
            cardapio.metodos.carregarValores();

        }
    },

    diminuirQuantidadeCarrinho: (id) => {

        let qntdAtual = parseInt($("#qntd-carrinho-" + id).text());

        if(qntdAtual > 1){
            $("#qntd-carrinho-" + id).text(qntdAtual - 1);
            cardapio.metodos.atualizarCarrinho(id , qntdAtual - 1);
        }
        else{
            cardapio.metodos.removerItemCarrinho(id);
        }

    },


    aumentarQuantidadeCarrinho: (id) => {

        let qntdAtual = parseInt($("#qntd-carrinho-" + id).text());
        $("#qntd-carrinho-" + id).text(qntdAtual + 1);
        cardapio.metodos.atualizarCarrinho(id , qntdAtual + 1);
    },


    removerItemCarrinho: (id) => {

        MEU_CARRINHO = $.grep(MEU_CARRINHO, (e , i) => { return e.id !=id});
        cardapio.metodos.carregarCarrinho();

        cardapio.metodos.atualizarBadgeTotal();

    },

    atualizarCarrinho: (id , qntd) => {

        let objIndex = MEU_CARRINHO.findIndex((obj => obj.id == id));
        MEU_CARRINHO[objIndex].qntd = qntd;

        cardapio.metodos.atualizarBadgeTotal();

        cardapio.metodos.carregarValores();

    },

    carregarValores: () => {

        VALOR_CARRINHO = 0;

        $("#lblSubTotal").text('R$ 0,00');
        $("#lblValorEntrega").text('+ R$ 0,00');
        $("#lblValorTotal").text('R$ 0,00');

        $.each(MEU_CARRINHO, (i , e) => {

            VALOR_CARRINHO += parseFloat(e.price * e.qntd);

            if((i + 1) == MEU_CARRINHO.length) {
                $("#lblSubTotal").text(`R$ ${VALOR_CARRINHO.toFixed(2).replace('.' , ',')}`);
                $("#lblValorEntrega").text(`+ R$ ${VALOR_ENTREGA.toFixed(2).replace('.' , ',')}`);
                $("#lblValorTotal").text(`R$ ${(VALOR_CARRINHO + VALOR_ENTREGA).toFixed(2).replace('.' , ',')}`);
            }

        })

    },

    carregarEndereco: () => {

        if(MEU_CARRINHO.length <= 0) {
            cardapio.metodos.mensagem('Seu carrinho está vazio!');
            return;
        }

        cardapio.metodos.carregarEtapa(2);

    },

    buscarCep: () => {

        let cep = $("#txtCEP").val().trim().replace(/\D/g, '');

        if(cep != "") {

            let validacep = /^[0-9]{8}$/;

            if(validacep.test(cep)) {

                $.getJSON("https://viacep.com.br/ws/" + cep + "/json/?callback=?", function(dados) {

                if(!("erro" in dados)) {

                    $("#txtEndereço").val(dados.logradouro);
                    $("#txtBairro").val(dados.bairro);
                    $("#txtCidade").val(dados.localidade);
                    $("#ddlUF").val(dados.uf);
                    $("#txtNumero").focus();

                }
                else{
                    cardapio.metodos.mensagem('CEP não encontrado! Preencha as informações manualmente.');
                    $("#txtEndereco").focus();
                }

                })

            }
            else{
                cardapio.metodos.mensagem('Formato do CEP é inválido!');
                $("#txtCEP").focus();
            }

        }
        else{
            cardapio.metodos.mensagem('Informe o CEP, por favor.');
            $("#txtCEP").focus();
        }
    },

    resumoPedido: () => {

        let cep = $("#txtCEP").val().trim();
        let endereco = $("#txtEndereço").val().trim();
        let bairro = $("#txtBairro").val().trim();
        let cidade = $("#txtCidade").val().trim();
        let uf = $("#ddlUF").val().trim();
        let numero = $("#txtNumero").val().trim();
        let complemento = $("#txtComplemento").val().trim();

        if(cep.length <= 0) {
            cardapio.metodos.mensagem('Informe o CEP, por favor.')
            $("#txtCEP").focus();
            return;
        }

        if(endereco.length <= 0) {
            cardapio.metodos.mensagem('Informe o Endereço, por favor.')
            $("#txtEndereço").focus();
            return;
        }

        if(bairro.length <= 0) {
            cardapio.metodos.mensagem('Informe o Bairro, por favor.')
            $("#txtBairro").focus();
            return;
        }

        if(cidade.length <= 0) {
            cardapio.metodos.mensagem('Informe a Cidade, por favor.')
            $("#txtCidade").focus();
            return;
        }

        if(uf == "-1") {
            cardapio.metodos.mensagem('Informe a UF, por favor.')
            $("#ddlUF").focus();
            return;
        }

        if(numero.length <= 0) {
            cardapio.metodos.mensagem('Informe o Numero, por favor.')
            $("#txtNumero").focus();
            return;
        }

        MEU_ENDERECO = {
            cep: cep,
            endereco: endereco,
            bairro: bairro,
            cidade: cidade,
            uf: uf,
            numero: numero,
            complemento: complemento

        }

        cardapio.metodos.carregarEtapa(3);
        cardapio.metodos.carregarResumo();

    },

    carregarResumo: () => {

        $("#ListaItensResumo").html('');

        $.each(MEU_CARRINHO, (i, e) => {

            let temp = cardapio.templetes.itemResumo.replace(/\${img}/g, e.img)
                .replace(/\${name}/g, e.name)
                .replace(/\${price}/g, e.price.toFixed(2).replace('.' , ','))
                .replace(/\${qntd}/g, e.qntd)

            $("#ListaItensResumo").append(temp);

        });

        $("#resumoEndereco").html(`${MEU_ENDERECO.endereco}, ${MEU_ENDERECO.numero}, ${MEU_ENDERECO.bairro}`);
        $("#cidadeEndereco").html(`${MEU_ENDERECO.cidade}-${MEU_ENDERECO.uf} / ${MEU_ENDERECO.cep} ${MEU_ENDERECO.complemento}`);

        cardapio.metodos.finalizarPedido();

    },

    finalizarPedido: () => {
        
        if(MEU_CARRINHO.length > 0 && MEU_ENDERECO != null) {

            let texto = ' Olá gostaria de fazer um pedido:';
            texto += `\n*Itens do Pedido:*\n\n\${itens}`;
            texto += `\n*Endereço de entrega:*`;
            texto += `\n${MEU_ENDERECO.endereco}, ${MEU_ENDERECO.numero}, ${MEU_ENDERECO.bairro}`;
            texto += `\n${MEU_ENDERECO.cidade}-${MEU_ENDERECO.uf} / ${MEU_ENDERECO.cep} ${MEU_ENDERECO.complemento}`;
            texto += `\n\n*Total (com entrega): R$ ${(VALOR_CARRINHO + VALOR_ENTREGA).toFixed(2).replace('.' , ',')}*`;

            let itens = '';

            $.each(MEU_CARRINHO, (i, e) => {

                itens += `*${e.qntd}x* ${e.name} ....... R$ ${e.price.toFixed(2).replace('.' , ',')} \n`;

                if((i + 1) == MEU_CARRINHO.length) {

                    texto = texto.replace(/\${itens}/g, itens);

                    // converte a URL 
                    let encode = encodeURI(texto);
                    let URL = `https://wa.me/${CELULAR_EMPRESA}?text=${encode}`;

                    $("#btnEtapaResumo").attr('href', URL);

                }

            })

        }

    },

    carregarBotaoReserva: () => {

        let texto = 'Olá, gostaria de fazer uma *reserva*.';

        let encode = encodeURI(texto);
        let URL = `https://wa.me/${CELULAR_EMPRESA}?text=${encode}`;

        $("#btnReserva").attr('href', URL);

    },

    carregarBotaoLigar: () => {
        $("#btnLigar").attr('href', `tel:${CELULAR_EMPRESA}`);

    },


    abrirDepoimento: (depoimento) => {

        $("#depoimento-1").addClass('hidden');
        $("#depoimento-2").addClass('hidden');
        $("#depoimento-3").addClass('hidden');

        $("#btnDepoimento-1").removeClass('active');
        $("#btnDepoimento-2").removeClass('active');
        $("#btnDepoimento-3").removeClass('active');

        $("#depoimento-" + depoimento).removeClass('hidden');
        $("#btnDepoimento-" + depoimento).addClass('active');
    },

    carregarBotaoWhats: () => {
        let texto = `Olá, gostaria de uma ajuda.`;

        let encode = encodeURI(texto);
        let URL = `https://wa.me/${CELULAR_EMPRESA}?text=${encode}`;

        $("#btnWhatsBanner").attr('href', URL);
    },

    carregarBotaoWhastFooter: () => {
        let texto = `Olá, gostaria de uma ajuda.`;

        let encode = encodeURI(texto);
        let URL = `https://wa.me/${CELULAR_EMPRESA}?text=${encode}`;

        $("#btnWhatsFooter").attr('href', URL);
    },

     abrirDetalhesProduto: (id) => {
        let categoria = $(".container-menu a.active").attr('id').split('menu-')[1];
        let filtro = MENU[categoria];
        let produto = $.grep(filtro, (e, i) => { return e.id == id });

        if (produto.length > 0) {
            PRODUTO_DETALHES_ATUAL = produto[0];
            QUANTIDADE_DETALHES = 1;

            // Preencher os dados do modal
            $("#detalhesImg").attr('src', PRODUTO_DETALHES_ATUAL.img);
            $("#detalhesNome").text(PRODUTO_DETALHES_ATUAL.name);
            $("#detalhesPreco").text(`R$ ${PRODUTO_DETALHES_ATUAL.price.toFixed(2).replace('.', ',')}`);
            $("#detalhesDescricao").text(PRODUTO_DETALHES_ATUAL.descricao || 'Delicioso produto preparado com ingredientes selecionados.');
            $("#quantidadeDetalhes").text(QUANTIDADE_DETALHES);

            // Preencher ingredientes
            let ingredientesHtml = '';
            if (PRODUTO_DETALHES_ATUAL.ingredientes && PRODUTO_DETALHES_ATUAL.ingredientes.length > 0) {
                PRODUTO_DETALHES_ATUAL.ingredientes.forEach(ingrediente => {
                    ingredientesHtml += `<li>${ingrediente}</li>`;
                });
            } else {
                ingredientesHtml = '<li>Ingredientes selecionados e de alta qualidade</li>';
            }
            $("#detalhesIngredientes").html(ingredientesHtml);

            // Mostrar modal
            $("#modalDetalhesProduto").removeClass('hidden');
        }
    },

    // Fechar detalhes do produto
    fecharDetalhesProduto: () => {
        $("#modalDetalhesProduto").addClass('hidden');
        PRODUTO_DETALHES_ATUAL = null;
        QUANTIDADE_DETALHES = 1;
    },

    // Controlar quantidade no modal de detalhes
    diminuirQuantidadeDetalhes: () => {
        if (QUANTIDADE_DETALHES > 1) {
            QUANTIDADE_DETALHES--;
            $("#quantidadeDetalhes").text(QUANTIDADE_DETALHES);
        }
    },

    aumentarQuantidadeDetalhes: () => {
        QUANTIDADE_DETALHES++;
        $("#quantidadeDetalhes").text(QUANTIDADE_DETALHES);
    },

    // Adicionar ao carrinho a partir do modal de detalhes
    adicionarDoDetalhes: () => {
        if (PRODUTO_DETALHES_ATUAL && QUANTIDADE_DETALHES > 0) {
            let existe = $.grep(MEU_CARRINHO, (elem, index) => { return elem.id == PRODUTO_DETALHES_ATUAL.id });

            if (existe.length > 0) {
                let objIndex = MEU_CARRINHO.findIndex((obj => obj.id == PRODUTO_DETALHES_ATUAL.id));
                MEU_CARRINHO[objIndex].qntd = MEU_CARRINHO[objIndex].qntd + QUANTIDADE_DETALHES;
            } else {
                let produto = {...PRODUTO_DETALHES_ATUAL};
                produto.qntd = QUANTIDADE_DETALHES;
                MEU_CARRINHO.push(produto);
            }

            cardapio.metodos.mensagem('Item adicionado ao carrinho!', 'green');
            cardapio.metodos.atualizarBadgeTotal();
            cardapio.metodos.fecharDetalhesProduto();
        }
    },








    //Mensagens---
    mensagem: (texto, cor = 'red', tempo = 3500) => {

        let id = Math.floor(Date.now() * Math.random()).toString();
        
        let msg = `<div id="msg-${id}" class="animated fadeInDown toast ${cor}">${texto}</div>`

        $("#container-mensagens").append(msg);

        setTimeout(() => {
            $("#msg-" + id).removeClass('fadeInDown');
            $("#msg-" + id).addClass('fadeOutUp');
            setTimeout(() => {
                $("#msg-" + id).remove();
            }, 800)
        }, tempo)

    },

}



cardapio.templetes = {

    //  itemDetalhe: `
    //     <div class="col-12 col-lg-3 col-md-3 col-sm-6 mb-4 animated wow fadeInUp delay-04s">
    //         <div class="card card-item" id="\${id}">
    //             <div class="img-produto" style="cursor: pointer;" onclick="cardapio.metodos.abrirDetalhesProduto('\${id}')">
    //                 <img src="\${img}" />
    //             </div>
    //             <p class="title-produto mt-2 text-center">
    //                 <b>\${name}</b>
    //             </p>
    //             <p class="price-produto text-center">
    //                 <b>R$ \${price}</b>
    //             </p>
    //             <div class="add-carrinho animated fadeIn delay-02s">
    //                 <span class="btn-menos" onclick="cardapio.metodos.diminuirQuantidade('\${id}')"><i class="fas fa-minus"></i></span>
    //                 <span class="add-numero-itens" id="qntd-\${id}">0</span>
    //                 <span class="btn-mais" onclick="cardapio.metodos.aumentarQuantidade('\${id}')"><i class="fas fa-plus"></i></span>
    //                 <span class="btn btn-add" onclick="cardapio.metodos.adicionarAoCarrinho('\${id}')"><i class="fa fa-shopping-bag"></i></span>
    //             </div>
    //         </div>
    //     </div>
    // `,
    // // ... outros templates ...


    // item: `
    //         <div class="col-12 col-lg-3 col-md-3 col-sm-6 mb-4 animated wow fadeInUp delay-04s">
    //             <div class="card card-item" id="\${id}">
    //                 <div class="img-produto">
    //                     <img src="\${img}" />
    //                 </div>
    //                 <p class="title-produto mt-2 text-center">
    //                     <b>\${name}</b>
    //                 </p>
    //                 <p class="price-produto text-center">
    //                     <b>R$ \${price}</b>
    //                 </p>
    //                 <div class="add-carrinho animated fadeIn delay-02s">
    //                     <span class="btn-menos" onclick="cardapio.metodos.diminuirQuantidade('\${id}')"><i class="fas fa-minus"></i></span>
    //                     <span class="add-numero-itens" id="qntd-\${id}">0</span>
    //                     <span class="btn-mais" onclick="cardapio.metodos.aumentarQuantidade('\${id}')"><i class="fas fa-plus"></i></span>
    //                     <span class="btn btn-add" onclick="cardapio.metodos.adicionarAoCarrinho('\${id}')"><i class="fa fa-shopping-bag"></i></span>
    //                 </div>
    //             </div>
    //         </div>
    // `,

    // itemCarrinho: `
    //                 <div class="col-12 item-carrinho animated fadeIn">
    //                     <div class="img-produto">
    //                         <img src="\${img}"/>
    //                     </div>

    //                     <div class="dados-produto">
    //                         <p class="title-produto"><b>\${name}</b></p>
    //                         <p class="price-produto"><b>R$ \${price}</b></p>
    //                     </div>
    //                     <div class="add-carrinho">
    //                         <span class="btn-menos" onclick="cardapio.metodos.diminuirQuantidadeCarrinho('\${id}')"><i class="fas fa-minus"></i></span>
    //                         <span class="add-numero-itens" id="qntd-carrinho-\${id}">\${qntd}</span>
    //                         <span class="btn-mais" onclick="cardapio.metodos.aumentarQuantidadeCarrinho('\${id}')"><i class="fas fa-plus"></i></span>
    //                         <span class="btn btn-remove no-mobile" onclick="cardapio.metodos.removerItemCarrinho('\${id}')"><i class="fa fa-times"></i></span>
    //                     </div>
    //                 </div> 
    // `,

    // itemResumo: `
    
    //             <div class="col-12 item-carrinho resumo animated fadeIn">
    //                 <div class="img-produto-resumo">
    //                     <img src="\${img}"/>
    //                 </div>
    //                 <div class="dados-produto animated fadeIn">
    //                     <p class="title-produto-resumo">
    //                         <b>\${name}</b>
    //                     </p>
    //                     <p class="price-produto-resumo">
    //                         <b>R$ \${price}</b>
    //                     </p>
    //                 </div>
    //                 <p class="quantidade-produto-resumo">
    //                     x <b>\${qntd}</b>
    //                 </p>
    //             </div>

    // `

    item: `
        <div class="col-12 col-lg-3 col-md-3 col-sm-6 mb-4 animated wow fadeInUp delay-04s">
            <div class="card card-item" id="\${id}">
                <div class="img-produto" style="cursor: pointer;" onclick="cardapio.metodos.abrirDetalhesProduto('\${id}')">
                    <img src="\${img}" />
                </div>
                <p class="title-produto mt-2 text-center">
                    <b>\${name}</b>
                </p>
                <p class="price-produto text-center">
                    <b>R$ \${price}</b>
                </p>
                <div class="add-carrinho animated fadeIn delay-02s">
                    <span class="btn-menos" onclick="cardapio.metodos.diminuirQuantidade('\${id}')"><i class="fas fa-minus"></i></span>
                    <span class="add-numero-itens" id="qntd-\${id}">0</span>
                    <span class="btn-mais" onclick="cardapio.metodos.aumentarQuantidade('\${id}')"><i class="fas fa-plus"></i></span>
                    <span class="btn btn-add" onclick="cardapio.metodos.adicionarAoCarrinho('\${id}')"><i class="fa fa-shopping-bag"></i></span>
                </div>
            </div>
        </div>
    `,

    itemCarrinho: `
        <div class="col-12 item-carrinho animated fadeIn">
            <div class="img-produto">
                <img src="\${img}"/>
            </div>
            <div class="dados-produto">
                <p class="title-produto"><b>\${name}</b></p>
                <p class="price-produto"><b>R$ \${price}</b></p>
            </div>
            <div class="add-carrinho">
                <span class="btn-menos" onclick="cardapio.metodos.diminuirQuantidadeCarrinho('\${id}')"><i class="fas fa-minus"></i></span>
                <span class="add-numero-itens" id="qntd-carrinho-\${id}">\${qntd}</span>
                <span class="btn-mais" onclick="cardapio.metodos.aumentarQuantidadeCarrinho('\${id}')"><i class="fas fa-plus"></i></span>
                <span class="btn btn-remove no-mobile" onclick="cardapio.metodos.removerItemCarrinho('\${id}')"><i class="fa fa-times"></i></span>
            </div>
        </div> 
    `,

    itemResumo: `
        <div class="col-12 item-carrinho resumo animated fadeIn">
            <div class="img-produto-resumo">
                <img src="\${img}"/>
            </div>
            <div class="dados-produto animated fadeIn">
                <p class="title-produto-resumo">
                    <b>\${name}</b>
                </p>
                <p class="price-produto-resumo">
                    <b>R$ \${price}</b>
                </p>
            </div>
            <p class="quantidade-produto-resumo">
                x <b>\${qntd}</b>
            </p>
        </div>
    `

}