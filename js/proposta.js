/* Proposta para o cliente: valores e descrições usados na caixa do mapa e na janela de preços. */
var PROPOSTA = {
  dev: 2000, mes: 200,
  itens: [
    ['Domínio', 'O endereço do sistema na internet: academiamedidaexata.com.br. Registro e renovação todo ano.'],
    ['Hospedagem', 'O servidor que deixa o sistema no ar, instalado no Brasil.'],
    ['Banco de dados e arquivos', 'Onde ficam alunos, matrículas, pagamentos e contratos. Até 50 GB, com as cópias de segurança.'],
    ['Cópia de segurança', 'Feita todos os dias e guardada por 30 dias.'],
    ['E-mails do sistema', 'Recuperação de senha e avisos para a equipe. Uso médio previsto: 10 por dia. Limite: 100 por dia.'],
    ['Suporte', 'Ajuda com dúvidas de uso e correção de erros.'],
    ['Manutenção', 'Atualizações de segurança do sistema e do servidor.']
  ],
  limite: 'O sistema avisa antes de chegar aos limites. Nada é cobrado a mais sem a sua aprovação.',
  fora: ['Fases 2, 3 e Futuro: orçamento separado, só se a academia quiser.', 'Taxas de outras empresas, como WhatsApp, Pix, cartão e assinatura eletrônica: pagas direto a elas.', 'Caixas de e-mail da equipe, como contato@academiamedidaexata.com.br.', 'Funções novas, fora da Fase 1: combinadas antes de fazer.'],
  condicao: 'Para até 250 alunos e 20 funcionários. Forma de pagamento e prazo a combinar. Totais sem reajuste.'
};
PROPOSTA.reais = function (n) { return 'R$ ' + n.toLocaleString('pt-BR'); };
PROPOSTA.html = function (h) {
  var P = PROPOSTA, r = P.reais, sub = function (t) { return '<' + h + '>' + t + '</' + h + '>'; };
  return '<div class="pr-valores"><p><span>Desenvolvimento</span><b>' + r(P.dev) + '</b><small>uma vez</small></p><p><span>Mensalidade</span><b>' + r(P.mes) + '</b><small>por mês</small></p></div>' +
    '<table class="pr-tab"><caption>O que a academia paga</caption><thead><tr><th scope="col">Item</th><th scope="col">O que é</th><th scope="col">Valor</th></tr></thead><tbody>' +
    '<tr class="pr-forte"><th scope="row">Desenvolvimento da Fase 1</th><td>' + DADOS.fases[1].resumo + '</td><td>' + r(P.dev) + ', uma vez</td></tr>' +
    P.itens.map(function (x, i) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td>' + (i ? '' : '<td class="pr-mes" rowspan="' + P.itens.length + '"><b>' + r(P.mes) + '</b> por mês, com tudo isto incluído<span class="pr-lim">' + P.limite + '</span></td>') + '</tr>'; }).join('') + '</tbody></table>' +
    '<div class="pr-duas"><div>' + sub('Total acumulado') + '<table class="pr-tab pr-total"><thead><tr>' + [1, 2, 3].map(function (a) { return '<th scope="col">' + a + (a > 1 ? ' anos' : ' ano') + '</th>'; }).join('') + '</tr></thead><tbody><tr>' + [1, 2, 3].map(function (a) { return '<td>' + r(P.dev + P.mes * 12 * a) + '</td>'; }).join('') + '</tr></tbody></table><p class="pr-nota">' + P.condicao + '</p></div>' +
    '<div>' + sub('Não está incluído') + '<ul class="pr-fora">' + P.fora.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>';
};
