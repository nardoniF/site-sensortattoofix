/**
 * Traduções PT/EN/IT/DE/ES/PL — checkout, loja e UI compartilhada.
 * Ative com ?lang= ou vindo de /en/, /it/, /de/, /es/, /pl/, /sl/, /fr/, /nl/, /sv/, /no/, /fi/
 */
window.STF_I18N = (function () {
  const STRINGS = {
    pt: {
      'brand.tagline': 'A paz entre a tinta e o silício',
      'nav.cart': 'Carrinho',
      'nav.back': 'Voltar',
      'nav.home': 'Início',
      'nav.myOrders': 'Meus pedidos',
      'nav.logout': 'Sair',
      'nav.login': 'Entrar',
      'nav.accountMenu': 'Menu da conta',
      'nav.guest': 'Cliente',
      'cart.title': 'Seu carrinho',
      'cart.orderTitle': 'Seu pedido',
      'cart.empty': 'Carrinho vazio',
      'cart.addMore': 'Adicionar mais produtos',
      'cart.qty': 'Quantidade',
      'cart.decrease': 'Diminuir',
      'cart.increase': 'Aumentar',
      'cart.remove': 'Remover',
      'pelicula.upsellTitle': 'Aproveite o frete',
      'pelicula.upsellHint': 'Acessórios compatíveis com seu smartwatch',
      'pelicula.add': 'Adicionar película',
      'pelicula.added': 'Película adicionada ao carrinho!',
      'pelicula.inCart': 'No carrinho',
      'agregados.upsellTitle': 'Aproveite o frete',
      'agregados.upsellHint': 'Acessórios compatíveis com seu smartwatch',
      'agregados.forYourModel': 'Para o seu {model}',
      'agregados.sectionPelicula': 'Películas de tela',
      'agregados.sectionPulseira': 'Pulseiras',
      'agregados.descPelicula': 'Protege a tela do seu smartwatch dos riscos',
      'agregados.descPulseira': 'Conforto e estilo no mesmo envio',
      'agregados.zoomImage': 'Ampliar foto do produto',
      'agregados.zoomClose': 'Fechar',
      'pulseira.add': 'Adicionar pulseira',
      'pulseira.added': 'Pulseira adicionada ao carrinho!',
      'pulseira.inCart': 'No carrinho',
      'summary.subtotal': 'Subtotal',
      'summary.discount': 'Desconto',
      'summary.shipping': 'Frete',
      'summary.shippingIntl': 'Frete internacional',
      'summary.paypalFee': 'Taxa PayPal',
      'summary.total': 'Total',
      'summary.order': 'Pedido',
      'summary.totalLabel': 'Total:',
      'trust.securePay': 'Pagamento seguro',
      'trust.shipping': 'Envio rastreado',
      'trust.email': 'Confirmação por e-mail',
      'step.data': 'Dados',
      'step.payment': 'Pagamento',
      'step.confirm': 'Confirmação',
      'section.yourData': 'Seus dados',
      'section.shippingDest': 'Destino do envio',
      'section.chooseShipping': 'Escolha o frete',
      'pay.title': 'Forma de pagamento',
      'form.fullName': 'Nome completo',
      'form.email': 'E-mail',
      'form.whatsapp': 'WhatsApp',
      'form.phone': 'Telefone',
      'form.cpf': 'CPF',
      'form.docOptional': 'Documento (opcional)',
      'form.watchBrand': 'Marca',
      'form.watchBrandSelect': 'Selecione a marca',
      'form.watchModel': 'Modelo',
      'form.watchHint': 'O kit smartwatch é feito para o seu relógio — escolha marca e modelo antes de continuar.',
      'form.watchSelect': 'Selecione o modelo',
      'form.bandHint': 'O kit smartband é feito para a sua pulseira — escolha marca e modelo da smartband.',
      'form.bandBrandSelect': 'Selecione a marca da smartband',
      'form.bandSelect': 'Selecione o modelo da smartband',
      'form.bandNotesPhRequired': 'Informe marca e modelo da sua smartband',
      'form.observacoesHelpAria': 'Medição opcional do sensor',
      'form.observacoesMeasureTitle': 'Corte sob medida',
      'form.observacoesMeasureHint': 'Para mais precisão, meça o diâmetro do sensor no fundo do relógio (mm), com uma régua, de ponta a ponta do círculo.',
      'form.sensorMismatch': 'Atenção: este relógio costuma ter sensor de {watch} mm e a lente no carrinho é {lens} mm. Confira a medida com a régua.',
      'form.notesOptional': 'Observações (opcional)',
      'form.notesRequired': 'Observações',
      'form.notesPhOptional': 'Opcional: diâmetro do sensor (mm), instruções de entrega…',
      'form.notesPhRequired': 'Informe marca e modelo do seu smartwatch',
      'form.notesPhDefault': 'Ex.: marca e modelo do relógio, cor da pulseira, instruções de entrega…',
      'form.country': 'País',
      'form.cep': 'CEP',
      'form.street': 'Rua',
      'form.number': 'Número',
      'form.complement': 'Complemento',
      'form.district': 'Bairro',
      'form.city': 'Cidade',
      'form.state': 'UF',
      'form.postal': 'Código postal',
      'form.streetIntl': 'Endereço (número + rua)',
      'form.stateIntl': 'Estado / Província',
      'form.stateIntlPh': 'Opcional',
      'form.streetIntlPh': '10 Main Street',
      'form.numberIntlPh': '78',
      'form.phonePh': '(11) 99999-9999',
      'form.phoneNationalPh': '4123 456 789',
      'account.logged': 'Olá, {name} — você está logado.',
      'account.ordersAt': 'Seus pedidos ficam em',
      'account.myAccount': 'Minha Conta',
      'account.tabRegister': 'Criar conta',
      'account.tabLogin': 'Já tenho conta',
      'account.createCheck': 'Criar conta para acompanhar pedidos (recomendado)',
      'account.checkoutTitle': 'Conta (opcional)',
      'account.password': 'Senha da conta (mín. 6 caracteres)',
      'account.passwordPh': 'Crie sua senha',
      'account.showPassword': 'Mostrar senha',
      'account.hidePassword': 'Ocultar senha',
      'account.loginHint': 'Entre com sua conta para preencher os dados automaticamente.',
      'account.loginEmail': 'E-mail da conta',
      'account.loginEmailPh': 'seu@email.com',
      'account.loginPasswordPh': 'Sua senha',
      'account.passwordShort': 'Senha',
      'account.loginBtn': 'Entrar',
      'account.loginEntering': 'Entrando...',
      'account.loginOk': 'Login realizado!',
      'account.loginNeedCreds': 'Informe e-mail e senha.',
      'account.loginBeforeContinue': 'Clique em Entrar com e-mail e senha antes de continuar, ou limpe os campos para seguir como visitante.',
      'account.loginUnavailable': 'Login indisponível. Tente em Minha Conta.',
      'account.loginFail': 'Não foi possível entrar.',
      'conta.title': 'Minha Conta',
      'conta.pageTitle': 'Minha Conta | Sensor TattooFix',
      'conta.intro': 'Acesse seus pedidos ou crie uma conta para comprar mais rápido.',
      'conta.tabLogin': 'Entrar',
      'conta.tabRegister': 'Criar conta',
      'conta.email': 'E-mail',
      'conta.password': 'Senha',
      'conta.forgotLink': 'Esqueci minha senha',
      'conta.forgotSending': 'Enviando…',
      'conta.forgotSent': 'Se existir uma conta com este e-mail, enviamos um link para redefinir a senha.',
      'conta.resetMismatch': 'As senhas não coincidem.',
      'conta.resetSaving': 'Salvando…',
      'conta.resetDone': 'Senha atualizada. Você já está logado.',
      'conta.fullName': 'Nome completo',
      'conta.whatsapp': 'WhatsApp',
      'conta.cpf': 'CPF',
      'conta.passwordRegister': 'Senha (mín. 6 caracteres)',
      'conta.btnLogin': 'Entrar',
      'conta.btnRegister': 'Criar conta',
      'conta.btnLogout': 'Sair',
      'conta.hello': 'Olá, {name}',
      'conta.ordersMeta': 'Seus pedidos na Loja Oficial',
      'conta.buyMore': 'Comprar mais',
      'conta.noOrders': 'Nenhum pedido ainda.',
      'conta.goShop': 'Ir à loja',
      'conta.statusPaid': 'Pago',
      'conta.statusPending': 'Aguardando pagamento',
      'conta.statusCancelled': 'Cancelado',
      'conta.cancelOrder': 'Cancelar pedido',
      'conta.cancelHint': 'Só é possível cancelar pedidos ainda não pagos. Depois do pagamento, fale conosco por e-mail ou WhatsApp.',
      'conta.cancelAlt.wait': 'Voltar e concluir o pagamento quando quiser',
      'conta.cancelAlt.support': 'Dúvida? Fale no WhatsApp / e-mail',
      'conta.cancelReasonLabel': 'Motivo',
      'conta.cancelNoteLabel': 'Detalhe (opcional, obrigatório em “Outro”)',
      'conta.cancelConfirm': 'Confirmar cancelamento',
      'conta.cancelConfirmAsk': 'Tem certeza que deseja cancelar este pedido?',
      'conta.cancelFailed': 'Não foi possível cancelar. Tente de novo ou fale conosco.',
      'conta.cancelReason.changed_mind': 'Desisti da compra',
      'conta.cancelReason.found_cheaper': 'Encontrei mais barato',
      'conta.cancelReason.wrong_product': 'Produto errado / não era o que eu queria',
      'conta.cancelReason.shipping_too_slow': 'Prazo de frete',
      'conta.cancelReason.payment_issue': 'Problema no pagamento',
      'conta.cancelReason.other': 'Outro',
      'conta.continuePay': 'Continuar pagamento',
      'conta.entering': 'Entrando...',
      'conta.creating': 'Criando conta...',
      'conta.created': 'Conta criada!',
      'conta.passwordMinErr': 'Senha mínima: 6 caracteres.',
      'conta.watch': 'Relógio',
      'conta.total': 'Total',
      'conta.tracking': 'Rastreio',
      'conta.trackShipment': 'Acompanhar envio',
      'conta.tabOrders': 'Meus pedidos',
      'conta.tabProfile': 'Meus dados',
      'conta.profileIntro': 'Atualize seus dados para o checkout e os avisos de pedido. O e-mail não pode ser alterado aqui.',
      'conta.sectionPersonal': 'Dados pessoais',
      'conta.sectionAddress': 'Endereço padrão (Brasil)',
      'conta.addressHint': 'Usado para preencher o checkout automaticamente.',
      'conta.sectionPassword': 'Alterar senha',
      'conta.passwordHint': 'Deixe em branco se não quiser mudar a senha.',
      'conta.currentPassword': 'Senha atual',
      'conta.newPassword': 'Nova senha',
      'conta.btnSaveProfile': 'Salvar alterações',
      'conta.saving': 'Salvando...',
      'conta.profileSaved': 'Dados atualizados!',
      'conta.formCep': 'CEP',
      'conta.formStreet': 'Rua',
      'conta.formNumber': 'Número',
      'conta.formComplement': 'Complemento',
      'conta.formDistrict': 'Bairro',
      'conta.formCity': 'Cidade',
      'conta.formState': 'UF',
      'conta.forgotIntro': 'Informe o e-mail da conta. Enviaremos um link para definir uma nova senha.',
      'conta.forgotBtn': 'Enviar link de redefinição',
      'conta.backToLogin': 'Voltar para entrar',
      'conta.resetIntro': 'Escolha uma nova senha para sua conta.',
      'conta.confirmPassword': 'Confirmar senha',
      'conta.btnResetPassword': 'Salvar nova senha',
      'conta.cpfOptional': '(opcional)',
      'conta.customerDefault': 'Cliente',
      'conta.sectionAddressIntl': 'Endereço de entrega padrão',
      'conta.formCountry': 'País',
      'conta.formZipIntl': 'CEP / código postal',
      'conta.formStreetIntl': 'Endereço',
      'conta.formAptNumber': 'Apto / número',
      'conta.formStateIntl': 'Estado / província',
      'ondeComprar.pageTitle': 'Onde Comprar | Sensor TattooFix',
      'ondeComprar.pageTitleEn': 'Where to Buy | Sensor TattooFix — Passcode & Heart Rate Problems',
      'ondeComprar.metaDesc': 'Relógio pede senha, não lê batimentos ou pausa treino sozinho? Compre a lente Sensor TattooFix na loja oficial.',
      'ondeComprar.metaDescEn': 'Watch asks for passcode, won\'t read heart rate or pauses workout on its own? Buy the Sensor TattooFix lens on our official store — PayPal, cards and tracked shipping.',
      'ondeComprar.badge': 'Kit Sensor TattooFix',
      'ondeComprar.badgeIntl': 'Sensor TattooFix Lens',
      'ondeComprar.h1': 'Escolha onde comprar com segurança',
      'ondeComprar.intro': 'Avaliações <strong>5 estrelas</strong> de clientes reais.',
      'ondeComprar.introEn': '<strong>5-star reviews</strong> from verified buyers.',
      'ondeComprar.navAbout': 'Sobre o produto',
      'ondeComprar.navAboutEn': 'About the product',
      'ondeComprar.payCard': 'Cartão',
      'ondeComprar.payCardEn': 'Card',
      'ondeComprar.paymentsAria': 'Formas de pagamento',
      'ondeComprar.paymentsAriaEn': 'Payment methods',
      'ondeComprar.trust': '5,0 em Google, Mercado Livre, Shopee e Amazon',
      'ondeComprar.trustEn': '5.0 · verified buyers',
      'nav.whereBuy': 'Onde comprar',
      'nav.store': 'Loja',
      'nav.langEn': 'EN',
      'nav.langPt': 'PT',
      'pay.pix': 'PIX',
      'pay.pixHint': 'Confirmação automática · QR Code na hora',
      'pay.cardBr': 'Cartão de crédito',
      'pay.cardBrHint': 'Pagamento seguro via Asaas',
      'pay.cardBrHintMp': 'Pagamento seguro via Mercado Pago',
      'pay.intlCard': 'Cartão internacional',
      'pay.intlCardHint': 'Visa, Mastercard, Amex — valor em R$, seu banco converte',
      'pay.paypal': 'PayPal',
      'pay.stripe': 'Cartão / Apple Pay / Google Pay',
      'pay.paypalHint': 'Cartão, débito ou saldo PayPal',
      'pay.pixIntl': 'PIX',
      'pay.pixIntlHint': 'Para quem tem conta bancária no Brasil (mesmo morando fora)',
      'pay.noticeBr': 'Após o pagamento, a confirmação é automática no site e por e-mail. PIX, cartão ou PayPal.',
      'pay.noticeIntl': 'Valores aproximados na sua moeda; cobrança em reais (BRL) via PayPal ou cartão.',
      'pay.noticeIntlAll': 'Valores aproximados na sua moeda; cobrança em BRL via PayPal ou cartão internacional.',
      'pay.noticeIntlNoPaypal': 'Valores aproximados na sua moeda; cobrança em BRL via cartão internacional.',
      'pay.noticeIntlPaypalOnly': 'Pagamento seguro via PayPal · cobrança em {currency} · envio internacional rastreado.',
      'pay.noticeIntlEmbedded': 'Cobrança em {currency} · PayPal ou cartão/Apple Pay/Google Pay via Stripe · envio rastreado.',
      'pay.noticeIntlEmbeddedStripe': 'Cartão, Apple Pay, Google Pay ou PayPal · cobrança em {currency} · envio rastreado.',
      'pay.noticeIntlEmbeddedPaypal': 'Pagamento seguro via PayPal · cobrança em {currency} · envio rastreado.',
      'pay.stripeHint': 'Pagamento seguro via Stripe · cobrança em {currency}',
      'pay.paypalHintUsd': 'Saldo PayPal, cartão ou débito · {currency}',
      'btn.continue': 'Continuar',
      'btn.continueNeedShipping': 'Calcule o frete para continuar',
      'btn.back': 'Voltar',
      'btn.pay': 'Finalizar pedido',
      'btn.processing': 'Processando...',
      'btn.copyPix': 'Copiar PIX',
      'btn.openCard': 'Abrir pagamento com cartão',
      'btn.payPaypal': 'Pagar com PayPal',
      'selfTest.btn': 'Confirmar teste (sem pagar)',
      'selfTest.hint': 'Pedido de teste detectado — confirme sem pagar.',
      'selfTest.summaryRef': 'Pedido de teste: valor real {ref} — cobrança simbólica {pay}.',
      'selfTest.summaryPay': 'Pedido de teste — cobrança simbólica {pay}.',
      'card.asaas': 'Pagamento seguro processado pelo Asaas.',
      'card.mp': 'Pagamento seguro no Mercado Pago (Visa, Mastercard, Amex). Valor em reais — seu banco converte.',
      'paypal.redirect': 'Redirecionando ao PayPal… Se não abrir, use o botão abaixo.',
      'confirm.hint': 'A confirmação é enviada automaticamente por e-mail.',
      'store.priceSuffix': 'cartão e PayPal',
      'store.intlSuffix': 'Cartão internacional · Envio para o exterior',
      'store.title': 'Loja Oficial',
      'store.loading': 'Carregando produtos...',
      'store.empty': 'Nenhum produto disponível no momento.',
      'store.added': 'Adicionado ao carrinho!',
      'store.addedName': '{name} adicionado ao carrinho!',
      'store.addedBtn': 'Adicionado',
      'store.modelSearch': 'Buscar modelo…',
      'store.modelPick': 'Escolher modelo',
      'store.outOfStock': 'Produto esgotado no momento.',
      'store.errorLoad': 'Erro ao carregar a loja.',
      'store.frete': '+ frete',
      'store.freteLine': '+ Frete: Mini Envios no Brasil · entrega rápida até ~8 km da Zona Norte (SP)',
      'store.lojaFreteShort': '+ frete',
      'store.lojaPriceSuffix': 'Mini Envios · cartão e PayPal',
      'store.add': 'Adicionar',
      'store.buy': 'Comprar',
      'store.stickyCart': 'Carrinho ({n})',
      'store.stickyCheckout': 'Fechar pedido',
      'store.ratingScore': '5,0',
      'store.ratingCount': '(15)',
      'store.ratingAria': 'Avaliação 5,0 de 5 com base em 15 avaliações',
      'store.alsoOnLabel': 'Também disponível em:',
      'store.mp.ml': 'Mercado Livre',
      'store.mp.shopee': 'Shopee',
      'store.mp.tiktok': 'TikTok Shop',
      'store.mp.amazon': 'Amazon',
      'alert.mpFail': 'Pagamento com cartão não foi concluído. Tente novamente.',
      'alert.intlCardUnavailable': 'Cartão internacional indisponível. Tente PayPal ou mais tarde.',
      'alert.paypalUnavailable': 'PayPal indisponível no momento. Tente novamente ou fale conosco no WhatsApp.',
      'alert.paypalCancel': 'Pagamento PayPal cancelado. Você pode retomar pelo link no e-mail ou criar um novo pedido.',
      'alert.paypalCancelRetry': 'Pagamento PayPal não concluído. Seu carrinho foi restaurado — escolha outra forma de pagamento ou tente o PayPal de novo.',
      'alert.cartEmpty': 'Seu carrinho está vazio.',
      'alert.required': 'Preencha todos os campos obrigatórios.',
      'alert.cpf': 'Informe o CPF.',
      'alert.phoneBr': 'Informe um WhatsApp válido com DDD.',
      'alert.phoneIntl': 'Informe um telefone internacional válido (ex.: +65 9123 4567).',
      'alert.watch': 'Selecione a marca e o modelo do smartwatch.',
      'alert.watchNotes': 'Informe o modelo do smartwatch nas observações.',
      'alert.band': 'Selecione a marca e o modelo da smartband.',
      'alert.bandNotes': 'Informe o modelo da smartband nas observações.',
      'alert.password': 'Crie uma senha com pelo menos 6 caracteres ou desmarque "Criar conta".',
      'alert.accountExistsBadPassword': 'Este e-mail já tem conta. Senha incorreta — tente de novo ou use “Esqueci minha senha”.',
      'alert.shippingWait': 'Aguarde o cálculo do frete e escolha uma opção de envio.',
      'alert.shippingPick': 'Selecione uma opção de frete.',
      'alert.paypalOnlyIntl': 'Neste checkout use PayPal para pagamento internacional.',
      'alert.intlDocNoAggregated': 'Carta/documento internacional envia só a lente do kit — remova películas e pulseiras do carrinho ou escolha envio em encomenda.',
      'alert.addrBr': 'Preencha o endereço brasileiro completo.',
      'alert.addrIntl': 'Preencha o endereço internacional.',
      'alert.pixIntlCpf': 'Para pagar com PIX no exterior, informe seu CPF (conta bancária no Brasil).',
      'alert.orderError': 'Erro ao processar pedido.',
      'alert.orderInvalid': 'Resposta inválida da API ao registrar pedido.',
      'alert.paypalConfirmFail': 'Falha ao confirmar PayPal.',
      'alert.paypalConfirmError': 'Erro ao confirmar PayPal.',
      'alert.cardBrUnavailable': 'Pagamento com cartão indisponível no momento. Tente PayPal ou mais tarde.',
      'alert.paymentPick': 'Selecione cartão ou PayPal para continuar.',
      'status.redirectMp': 'Redirecionando ao pagamento com cartão…',
      'status.confirmMp': 'Confirmando pagamento com cartão…',
      'status.pendingMp': 'Pagamento em análise — esta página atualiza automaticamente.',
      'status.redirectPaypal': 'Redirecionando ao PayPal…',
      'status.confirmPaypal': 'Confirmando pagamento PayPal…',
      'status.waitPaypal': 'Aguardando confirmação do PayPal…',
      'status.paypalOk': 'Pagamento PayPal confirmado! Você receberá a confirmação por e-mail.',
      'status.confirmStripe': 'Confirmando pagamento…',
      'status.paid': 'Pagamento confirmado! Você receberá a confirmação por e-mail em instantes.',
      'status.paidAlready': 'Pagamento já confirmado! Você receberá os detalhes por e-mail.',
      'status.waitPix': 'Aguardando confirmação automática do PIX...',
      'status.waitPixManual': 'Escaneie o QR Code ou copie o PIX abaixo. Esta página atualiza quando o pagamento for confirmado.',
      'status.pixRegistered': 'Pedido {id} registrado!',
      'status.pixManualHint': 'O PIX é na conta da loja — a confirmação é manual (não automática).',
      'status.pixWhatsapp': 'Enviar comprovante no WhatsApp',
      'status.pixWhatsappText': 'Olá! Paguei o PIX do pedido {id} ({total}). Segue o comprovante.',
      'status.cardWindow': 'Abra a janela de pagamento, conclua com cartão e volte aqui — a confirmação é automática.',
      'status.cardLink': 'Abra o link do cartão e volte aqui — a confirmação é automática.',
      'status.cardMpLink': 'Conclua o pagamento com cartão no Mercado Pago.',
      'status.paypalBtn': 'Conclua o pagamento no PayPal — use o botão abaixo se necessário.',
      'title.orderCard': 'Pedido registrado — pagamento com cartão',
      'title.orderPaypal': 'Pedido registrado — pagamento PayPal',
      'title.orderRegistered': 'Pedido registrado!',
      'title.paid': 'Pagamento confirmado!',
      'title.mpReceived': 'Pagamento recebido',
      'title.mpProcessing': 'Pagamento em processamento',
      'hint.mpReturn': 'Você será redirecionado ao Mercado Pago. A confirmação é automática ao voltar.',
      'hint.paypalReturn': 'Após pagar no PayPal, você voltará aqui com a confirmação automática.',
      'shipping.hint': 'Informe o destino para calcular o frete.',
      'shipping.calculating': 'Calculando frete...',
      'shipping.none': 'Nenhuma opção de frete disponível para este destino.',
      'shipping.error': 'Erro ao calcular frete.',
      'shipping.cepInvalid': 'CEP inválido.',
      'shipping.days': 'dias',
      'shipping.minutes': 'min',
      'shipping.document': 'documento/carta',
      'shipping.intlDocBlockedAggregated': 'Com acessórios no carrinho, só envio em encomenda internacional (não carta/documento).',
      'shipping.sourceCorreios': 'Correios',
      'shipping.sourceUber': 'Uber Direct',
      'shipping.sourceMotoboy': 'Envio particular',
      'shipping.sourceSuperfrete': 'Super Frete',
      'shipping.motoboyEta': 'até {hours}h',
      'shipping.sourceExport': 'Correios Exporta Fácil',
      'shipping.sourceConfig': 'Tabela fallback do admin — API falhou!',
      'shipping.sourceConfigShort': 'tabela admin (fallback)',
      'shipping.sourceEstimate': 'Estimativa por distância — valor real quando a API Correios estiver ativa',
      'shipping.sourceEstimateShort': 'estimativa',
      'shipping.uberTest': 'Modo teste Uber — valor simbólico (ex. R$ 0,01), sem entrega real. Em produção o frete será o preço real.',
      'shipping.intlPrefix': 'Internacional —',
      'shipping.intlDefault': 'Correios / carta',
      'shipping.serviceDocument': 'Frete internacional (lente)',
      'shipping.serviceParcel': 'Encomenda rastreada (kit completo)',
      'shipping.lensOnlyTitle': 'Frete internacional',
      'shipping.standard': 'Frete padrão',
      'shipping.express': 'Frete expresso',
      'shipping.arrivesBy': 'Chega até {date}',
      'status.pixManualConfirm': 'Esta página atualiza quando a loja confirmar o pagamento.',
      'shipping.optionsAria': 'Opções de frete',
      'form.fieldError': 'Verifique os campos destacados.',
      'store.modelBrandAll': 'Todas as marcas',
      'store.modelBrandFilter': 'Filtrar por marca',
      'coupon.label': 'Cupom de desconto',
      'coupon.placeholder': 'Ex: MARIA10',
      'coupon.apply': 'Aplicar',
      'coupon.empty': 'Informe o código do cupom.',
      'coupon.invalid': 'Cupom inválido ou inativo.',
      'coupon.applied': 'Cupom aplicado: {pct}% de desconto no produto.',
      'coupon.discountLabel': 'Desconto ({pct}%)',
      'coupon.validating': 'Validando cupom…',
      'coupon.noApi': 'Cupom indisponível no momento. Tente novamente.',
      'country.other': 'Outro país',
      'country.unsupported': 'País não atendido',
      'watch.otherModel': 'Outro modelo (informar nas observações)',
      'watch.otherBrand': 'Outra / não listada',
      'watch.groupOtherBrands': 'Outras marcas',
      'watch.groupOthers': 'Outros',
      'page.checkoutTitle': 'Comprar Direto | Sensor TattooFix — Loja Oficial',
      'page.checkoutDesc': 'Checkout oficial Sensor TattooFix — cartão, PayPal, envio nacional e internacional.',
      'page.checkoutTitleEn': 'Checkout | Sensor TattooFix — Official Store',
      'page.checkoutDescEn': 'Official Sensor TattooFix checkout — PayPal, cards, tracked shipping.'
    },
    en: {
      'brand.tagline': 'Peace between ink and silicon',
      'nav.cart': 'Cart',
      'nav.back': 'Back',
      'nav.home': 'Home',
      'nav.myOrders': 'My orders',
      'nav.logout': 'Log out',
      'nav.login': 'Log in',
      'nav.accountMenu': 'Account menu',
      'nav.guest': 'Customer',
      'cart.title': 'Your cart',
      'cart.orderTitle': 'Your order',
      'cart.empty': 'Cart is empty',
      'cart.addMore': 'Add more products',
      'cart.qty': 'Quantity',
      'cart.decrease': 'Decrease',
      'cart.increase': 'Increase',
      'cart.remove': 'Remove',
      'pelicula.upsellTitle': 'Save on shipping',
      'pelicula.upsellHint': 'Accessories compatible with your smartwatch',
      'pelicula.add': 'Add screen protector',
      'pelicula.added': 'Screen protector added to cart!',
      'pelicula.inCart': 'In cart',
      'agregados.upsellTitle': 'Save on shipping',
      'agregados.upsellHint': 'Accessories compatible with your smartwatch',
      'agregados.forYourModel': 'For your {model}',
      'agregados.sectionPelicula': 'Screen protectors',
      'agregados.sectionPulseira': 'Watch bands',
      'agregados.descPelicula': 'Protects your smartwatch screen from scratches',
      'agregados.descPulseira': 'Comfort and style in the same shipment',
      'agregados.zoomImage': 'View larger product photo',
      'agregados.zoomClose': 'Close',
      'pulseira.add': 'Add band',
      'pulseira.added': 'Band added to cart!',
      'pulseira.inCart': 'In cart',
      'summary.subtotal': 'Subtotal',
      'summary.discount': 'Discount',
      'summary.shipping': 'Shipping',
      'summary.shippingIntl': 'Shipping',
      'summary.paypalFee': 'PayPal fee',
      'summary.total': 'Total',
      'summary.order': 'Order',
      'summary.totalLabel': 'Total:',
      'trust.securePay': 'Secure checkout',
      'trust.shipping': 'Tracked shipping',
      'trust.email': 'Email confirmation',
      'step.data': 'Details',
      'step.payment': 'Payment',
      'step.confirm': 'Confirmation',
      'section.yourData': 'Your details',
      'section.shippingDest': 'Shipping destination',
      'section.chooseShipping': 'Choose shipping',
      'pay.title': 'Payment method',
      'form.fullName': 'Full name',
      'form.email': 'Email',
      'form.whatsapp': 'WhatsApp',
      'form.phone': 'Phone',
      'form.cpf': 'CPF (Brazilian tax ID)',
      'form.docOptional': 'ID document (optional)',
      'form.watchBrand': 'Brand',
      'form.watchBrandSelect': 'Select brand',
      'form.watchModel': 'Model',
      'form.watchHint': 'This smartwatch kit is made for your watch — pick brand and model before continuing.',
      'form.watchSelect': 'Select your model',
      'form.bandHint': 'This smartband kit is made for your band — pick brand and model.',
      'form.bandBrandSelect': 'Select smartband brand',
      'form.bandSelect': 'Select smartband model',
      'form.bandNotesPhRequired': 'Enter your smartband brand and model',
      'form.observacoesHelpAria': 'Optional sensor measurement',
      'form.observacoesMeasureTitle': 'Precision cut',
      'form.observacoesMeasureHint': 'For extra precision, measure the sensor diameter on the back of your watch (mm) with a ruler, edge to edge across the circle.',
      'form.sensorMismatch': 'Note: this watch usually has a {watch} mm sensor and your cart lens is {lens} mm. Double-check with a ruler.',
      'form.notesOptional': 'Notes (optional)',
      'form.notesRequired': 'Notes',
      'form.notesPhOptional': 'Optional: sensor diameter (mm), delivery instructions…',
      'form.notesPhRequired': 'Enter your smartwatch brand and model',
      'form.notesPhDefault': 'E.g. watch brand/model, band color, delivery instructions…',
      'form.country': 'Country',
      'form.cep': 'Postal code',
      'form.street': 'Street',
      'form.number': 'Number',
      'form.complement': 'Apt / suite',
      'form.district': 'District',
      'form.city': 'City',
      'form.state': 'State',
      'form.postal': 'Postal / ZIP code',
      'form.streetIntl': 'Street address',
      'form.stateIntl': 'State / Province',
      'form.stateIntlPh': 'Optional',
      'form.streetIntlPh': '10 Main Street',
      'form.numberIntlPh': '78',
      'form.phonePh': '+65 9123 4567',
      'form.phoneNationalPh': '4123 456 789',
      'account.logged': 'Hello, {name} — you are signed in.',
      'account.ordersAt': 'Your orders are in',
      'account.myAccount': 'My Account',
      'account.tabRegister': 'Create account',
      'account.tabLogin': 'I have an account',
      'account.createCheck': 'Create an account to track orders (recommended)',
      'account.checkoutTitle': 'Account (optional)',
      'account.password': 'Account password (min. 6 characters)',
      'account.passwordPh': 'Create your password',
      'account.showPassword': 'Show password',
      'account.hidePassword': 'Hide password',
      'account.loginHint': 'Sign in to fill in your details automatically.',
      'account.loginEmail': 'Account email',
      'account.loginEmailPh': 'you@email.com',
      'account.loginPasswordPh': 'Your password',
      'account.passwordShort': 'Password',
      'account.loginBtn': 'Sign in',
      'account.loginEntering': 'Signing in...',
      'account.loginOk': 'Signed in!',
      'account.loginNeedCreds': 'Enter email and password.',
      'account.loginBeforeContinue': 'Sign in with email and password before continuing, or clear the fields to continue as a guest.',
      'account.loginUnavailable': 'Sign-in unavailable. Try My Account.',
      'account.loginFail': 'Could not sign in.',
      'conta.title': 'My Account',
      'conta.pageTitle': 'My Account | Sensor TattooFix',
      'conta.intro': 'Sign in to see your orders or create an account for faster checkout.',
      'conta.tabLogin': 'Sign in',
      'conta.tabRegister': 'Create account',
      'conta.email': 'Email',
      'conta.password': 'Password',
      'conta.forgotLink': 'Forgot password?',
      'conta.forgotSending': 'Sending…',
      'conta.forgotSent': 'If an account exists for this email, we sent a reset link.',
      'conta.resetMismatch': 'Passwords do not match.',
      'conta.resetSaving': 'Saving…',
      'conta.resetDone': 'Password updated. You are signed in.',
      'conta.fullName': 'Full name',
      'conta.whatsapp': 'WhatsApp',
      'conta.cpf': 'CPF',
      'conta.passwordRegister': 'Password (min. 6 characters)',
      'conta.btnLogin': 'Sign in',
      'conta.btnRegister': 'Create account',
      'conta.btnLogout': 'Sign out',
      'conta.hello': 'Hello, {name}',
      'conta.ordersMeta': 'Your orders at the Official Store',
      'conta.buyMore': 'Shop more',
      'conta.noOrders': 'No orders yet.',
      'conta.goShop': 'Go to store',
      'conta.statusPaid': 'Paid',
      'conta.statusPending': 'Awaiting payment',
      'conta.statusCancelled': 'Cancelled',
      'conta.cancelOrder': 'Cancel order',
      'conta.cancelHint': 'You can only cancel unpaid orders. After payment, contact us by email or WhatsApp.',
      'conta.cancelAlt.wait': 'Go back and complete payment when ready',
      'conta.cancelAlt.support': 'Questions? Contact WhatsApp / email',
      'conta.cancelReasonLabel': 'Reason',
      'conta.cancelNoteLabel': 'Details (optional; required for “Other”)',
      'conta.cancelConfirm': 'Confirm cancellation',
      'conta.cancelConfirmAsk': 'Are you sure you want to cancel this order?',
      'conta.cancelFailed': 'Could not cancel. Try again or contact us.',
      'conta.cancelReason.changed_mind': 'Changed my mind',
      'conta.cancelReason.found_cheaper': 'Found a better price',
      'conta.cancelReason.wrong_product': 'Wrong product / not what I wanted',
      'conta.cancelReason.shipping_too_slow': 'Shipping time',
      'conta.cancelReason.payment_issue': 'Payment issue',
      'conta.cancelReason.other': 'Other',
      'conta.continuePay': 'Continue payment',
      'conta.entering': 'Signing in...',
      'conta.creating': 'Creating account...',
      'conta.created': 'Account created!',
      'conta.passwordMinErr': 'Password must be at least 6 characters.',
      'conta.watch': 'Watch',
      'conta.total': 'Total',
      'conta.tracking': 'Tracking',
      'conta.trackShipment': 'Track shipment',
      'conta.tabOrders': 'My orders',
      'conta.tabProfile': 'My details',
      'conta.profileIntro': 'Update your details for checkout and order notifications. Email cannot be changed here.',
      'conta.sectionPersonal': 'Personal details',
      'conta.sectionAddress': 'Default address (Brazil)',
      'conta.addressHint': 'Used to pre-fill checkout automatically.',
      'conta.sectionPassword': 'Change password',
      'conta.passwordHint': 'Leave blank if you do not want to change your password.',
      'conta.currentPassword': 'Current password',
      'conta.newPassword': 'New password',
      'conta.btnSaveProfile': 'Save changes',
      'conta.saving': 'Saving...',
      'conta.profileSaved': 'Details updated!',
      'conta.formCep': 'Postal code',
      'conta.formStreet': 'Street',
      'conta.formNumber': 'Number',
      'conta.formComplement': 'Complement',
      'conta.formDistrict': 'District',
      'conta.formCity': 'City',
      'conta.formState': 'State',
      'conta.forgotIntro': 'Enter your account email. We’ll send a link to choose a new password.',
      'conta.forgotBtn': 'Send reset link',
      'conta.backToLogin': 'Back to sign in',
      'conta.resetIntro': 'Choose a new password for your account.',
      'conta.confirmPassword': 'Confirm password',
      'conta.btnResetPassword': 'Save new password',
      'conta.cpfOptional': '(optional)',
      'conta.customerDefault': 'Customer',
      'conta.sectionAddressIntl': 'Default shipping address',
      'conta.formCountry': 'Country',
      'conta.formZipIntl': 'Postal / ZIP code',
      'conta.formStreetIntl': 'Street address',
      'conta.formAptNumber': 'Apt / number',
      'conta.formStateIntl': 'State / province',
      'ondeComprar.pageTitle': 'Where to Buy | Sensor TattooFix — Passcode & Heart Rate Problems',
      'ondeComprar.pageTitleEn': 'Where to Buy | Sensor TattooFix — Passcode & Heart Rate Problems',
      'ondeComprar.metaDesc': 'Watch asks for passcode, won\'t read heart rate or pauses workout on its own? Buy the Sensor TattooFix lens on our official store — PayPal, cards and tracked shipping.',
      'ondeComprar.metaDescEn': 'Watch asks for passcode, won\'t read heart rate or pauses workout on its own? Buy the Sensor TattooFix lens on our official store — PayPal, cards and tracked shipping.',
      'ondeComprar.badge': 'Sensor TattooFix Lens',
      'ondeComprar.badgeIntl': 'Sensor TattooFix Lens',
      'ondeComprar.h1': 'Official store',
      'ondeComprar.intro': '<strong>5-star reviews</strong> from verified buyers.',
      'ondeComprar.introEn': '<strong>5-star reviews</strong> from verified buyers.',
      'ondeComprar.navAbout': 'About the product',
      'ondeComprar.navAboutEn': 'About the product',
      'ondeComprar.payCard': 'Card',
      'ondeComprar.payCardEn': 'Card',
      'ondeComprar.paymentsAria': 'Payment methods',
      'ondeComprar.paymentsAriaEn': 'Payment methods',
      'ondeComprar.trust': '5.0 · verified buyers',
      'ondeComprar.trustEn': '5.0 · verified buyers',
      'nav.whereBuy': 'Where to buy',
      'nav.store': 'Store',
      'nav.langEn': 'EN',
      'nav.langPt': 'PT',
      'pay.pix': 'PIX',
      'pay.pixHint': 'Instant confirmation · QR code',
      'pay.cardBr': 'Credit card',
      'pay.cardBrHint': 'Secure payment via Asaas',
      'pay.cardBrHintMp': 'Secure card payment',
      'pay.intlCard': 'International card',
      'pay.intlCardHint': 'Visa, Mastercard, Amex — charged in BRL; your bank converts',
      'pay.paypal': 'PayPal',
      'pay.stripe': 'Card / Apple Pay / Google Pay',
      'pay.paypalHint': 'Card, debit or PayPal balance · {currency}',
      'pay.pixIntl': 'PIX',
      'pay.pixIntlHint': 'If you have a Brazilian bank account (even abroad)',
      'pay.noticeBr': 'After payment, confirmation is automatic on this page and by email.',
      'pay.noticeIntl': 'Approximate prices in your currency; charged in BRL via PayPal or card.',
      'pay.noticeIntlAll': 'Approximate prices in your currency; charged in BRL via PayPal or international card.',
      'pay.noticeIntlNoPaypal': 'Approximate prices in your currency; charged in BRL via international card.',
      'pay.noticeIntlPaypalOnly': 'Secure PayPal checkout · charged in {currency} · tracked international shipping.',
      'pay.noticeIntlEmbedded': 'Charged in {currency} · PayPal or card/Apple Pay/Google Pay via Stripe · tracked shipping.',
      'pay.noticeIntlEmbeddedStripe': 'Card, Apple Pay, Google Pay or PayPal · charged in {currency} · tracked shipping.',
      'pay.noticeIntlEmbeddedPaypal': 'Secure PayPal checkout · charged in {currency} · tracked shipping.',
      'pay.stripeHint': 'Secure payment via Stripe · charged in {currency}',
      'pay.paypalHintUsd': 'PayPal balance, card or debit · {currency}',
      'btn.continue': 'Continue',
      'btn.continueNeedShipping': 'Calculate shipping to continue',
      'btn.back': 'Back',
      'btn.pay': 'Place order',
      'btn.processing': 'Processing...',
      'btn.copyPix': 'Copy PIX code',
      'btn.openCard': 'Open card payment',
      'btn.payPaypal': 'Pay with PayPal',
      'selfTest.btn': 'Confirm test (skip payment)',
      'selfTest.hint': 'Test order detected — confirm without payment.',
      'selfTest.summaryRef': 'Test order: full amount {ref} — symbolic charge {pay}.',
      'selfTest.summaryPay': 'Test order — symbolic charge {pay}.',
      'card.asaas': 'Secure payment processed by Asaas.',
      'card.mp': 'Secure card payment (Visa, Mastercard, Amex). Charged in BRL — your bank converts.',
      'paypal.redirect': 'Redirecting to PayPal… If nothing opens, use the button below.',
      'confirm.hint': 'Confirmation is sent automatically by email.',
      'store.priceSuffix': 'Card & PayPal',
      'store.intlSuffix': 'PayPal & cards · Tracked shipping',
      'store.title': 'Official Store',
      'store.metaDescEn': 'Buy the Sensor TattooFix kit — optical lens when your watch asks for passcode all the time, won\'t read heart rate, disconnects or pauses workout on its own (often tattoo ink blocking the sensor). PayPal, cards and tracked shipping.',
      'store.loading': 'Loading products...',
      'store.empty': 'No products available at the moment.',
      'store.added': 'Added to cart!',
      'store.addedName': '{name} added to cart!',
      'store.addedBtn': 'Added',
      'store.modelSearch': 'Search model…',
      'store.modelPick': 'Choose model',
      'store.outOfStock': 'This item is currently out of stock.',
      'store.errorLoad': 'Error loading store.',
      'store.frete': '+ shipping',
      'store.freteLine': '+ Shipping: calculated at checkout',
      'store.lojaFreteShort': '+ shipping',
      'store.lojaPriceSuffix': 'PayPal & cards · Tracked shipping',
      'store.shippingChannelsIntl': 'Tracked shipping · price at checkout',
      'store.add': 'Add',
      'store.buy': 'Buy',
      'store.stickyCart': 'Cart ({n})',
      'store.stickyCheckout': 'Checkout',
      'store.ratingScore': '5.0',
      'store.ratingCount': '(15)',
      'store.ratingAria': 'Rated 5.0 out of 5 based on 15 reviews',
      'store.alsoOnLabel': 'Also available on:',
      'store.mp.ml': 'Mercado Libre',
      'store.mp.shopee': 'Shopee',
      'store.mp.tiktok': 'TikTok Shop',
      'store.mp.amazon': 'Amazon',
      'alert.mpFail': 'Card payment was not completed. Please try again.',
      'alert.intlCardUnavailable': 'International card unavailable. Try PayPal or again later.',
      'alert.paypalUnavailable': 'PayPal unavailable right now. Try again or contact us on WhatsApp.',
      'alert.paypalCancel': 'PayPal payment cancelled. Resume from the email link or place a new order.',
      'alert.paypalCancelRetry': 'PayPal payment was not completed. Your cart was restored — choose another payment method or try PayPal again.',
      'alert.cartEmpty': 'Your cart is empty.',
      'alert.required': 'Please fill in all required fields.',
      'alert.cpf': 'Please enter your CPF.',
      'alert.phoneBr': 'Please enter a valid phone number with area code.',
      'alert.phoneIntl': 'Please enter a valid international phone (e.g. +65 9123 4567).',
      'alert.watch': 'Please select your smartwatch brand and model.',
      'alert.watchNotes': 'Enter your smartwatch model in the notes field.',
      'alert.band': 'Please select your smartband brand and model.',
      'alert.bandNotes': 'Enter your smartband model in the notes field.',
      'alert.password': 'Create a password with at least 6 characters or uncheck "Create account".',
      'alert.accountExistsBadPassword': 'This email already has an account. Wrong password — try again or use “Forgot password”.',
      'alert.shippingWait': 'Wait for shipping quotes and choose an option.',
      'alert.shippingPick': 'Select a shipping option.',
      'alert.paypalOnlyIntl': 'On this checkout, use PayPal for international payment.',
      'alert.intlDocNoAggregated': 'International letter mail ships the lens only — remove screen protectors and bands from your cart, or choose parcel shipping.',
      'alert.addrBr': 'Please complete the Brazilian address.',
      'alert.addrIntl': 'Please complete the international address.',
      'alert.pixIntlCpf': 'To pay with PIX abroad, enter your CPF (Brazilian bank account).',
      'alert.orderError': 'Error processing order.',
      'alert.orderInvalid': 'Invalid response when creating order.',
      'alert.paypalConfirmFail': 'Failed to confirm PayPal payment.',
      'alert.paypalConfirmError': 'Error confirming PayPal payment.',
      'alert.cardBrUnavailable': 'Card payment unavailable. Try PayPal or again later.',
      'alert.paymentPick': 'Select card or PayPal to continue.',
      'status.redirectMp': 'Redirecting to card payment…',
      'status.confirmMp': 'Confirming card payment…',
      'status.pendingMp': 'Payment under review — this page updates automatically.',
      'status.redirectPaypal': 'Redirecting to PayPal…',
      'status.confirmPaypal': 'Confirming PayPal payment…',
      'status.waitPaypal': 'Waiting for PayPal confirmation…',
      'status.paypalOk': 'PayPal payment confirmed! You will receive an email shortly.',
      'status.confirmStripe': 'Confirming payment…',
      'status.paid': 'Payment confirmed! You will receive an email shortly.',
      'status.paidAlready': 'Payment already confirmed! Details will be sent by email.',
      'status.waitPix': 'Waiting for automatic PIX confirmation...',
      'status.waitPixManual': 'Scan the QR code or copy the PIX below. This page updates when payment is confirmed.',
      'status.pixRegistered': 'Order {id} placed!',
      'status.pixManualHint': 'PIX is paid to the shop account — confirmation is manual.',
      'status.pixWhatsapp': 'Send proof on WhatsApp',
      'status.pixWhatsappText': 'Hi! I paid PIX for order {id} ({total}). Proof attached.',
      'status.cardWindow': 'Open the payment window, complete with card and return here — confirmation is automatic.',
      'status.cardLink': 'Open the card link and return here — confirmation is automatic.',
      'status.cardMpLink': 'Complete card payment in the secure window.',
      'status.paypalBtn': 'Complete payment on PayPal — use the button below if needed.',
      'title.orderCard': 'Order placed — card payment',
      'title.orderPaypal': 'Order placed — PayPal payment',
      'title.orderRegistered': 'Order placed!',
      'title.paid': 'Payment confirmed!',
      'title.mpReceived': 'Payment received',
      'title.mpProcessing': 'Payment processing',
      'hint.mpReturn': 'You will be redirected to complete card payment. Confirmation is automatic when you return.',
      'hint.paypalReturn': 'After paying on PayPal, you will return here with automatic confirmation.',
      'shipping.hint': 'Enter destination to calculate shipping.',
      'shipping.calculating': 'Calculating shipping...',
      'shipping.none': 'No shipping options for this destination.',
      'shipping.error': 'Error calculating shipping.',
      'shipping.cepInvalid': 'Invalid postal code.',
      'shipping.days': 'days',
      'shipping.minutes': 'min',
      'shipping.document': 'document mail',
      'shipping.intlDocBlockedAggregated': 'With accessories in your cart, only international parcel shipping is available (not letter/document).',
      'shipping.sourceCorreios': 'National post (Brazil)',
      'shipping.sourceUber': 'Local courier',
      'shipping.sourceMotoboy': 'Local delivery',
      'shipping.sourceSuperfrete': 'Super Frete',
      'shipping.motoboyEta': 'within {hours}h',
      'shipping.sourceExport': 'Tracked mail',
      'shipping.sourceConfig': 'Standard rate',
      'shipping.sourceConfigShort': 'standard rate',
      'shipping.sourceEstimate': 'Estimated shipping — final price at checkout',
      'shipping.sourceEstimateShort': 'estimate',
      'shipping.uberTest': 'Test mode — symbolic price only.',
      'shipping.intlPrefix': 'International —',
      'shipping.intlDefault': 'Tracked mail',
      'shipping.serviceDocument': 'International shipping (lens)',
      'shipping.serviceParcel': 'Tracked parcel (full kit)',
      'shipping.noticeDocument': '',
      'shipping.noticeParcel': '',
      'shipping.lensOnlyTitle': 'International shipping',
      'shipping.standard': 'Standard shipping',
      'shipping.express': 'Express shipping',
      'shipping.arrivesBy': 'Arrives by {date}',
      'status.pixManualConfirm': 'This page updates when the shop confirms payment.',
      'shipping.optionsAria': 'Shipping options',
      'form.fieldError': 'Please check the highlighted fields.',
      'store.modelBrandAll': 'All brands',
      'store.modelBrandFilter': 'Filter by brand',
      'coupon.label': 'Discount code',
      'coupon.placeholder': 'e.g. MARIA10',
      'coupon.apply': 'Apply',
      'coupon.empty': 'Enter your coupon code.',
      'coupon.invalid': 'Invalid or inactive coupon.',
      'coupon.applied': 'Coupon applied: {pct}% off products.',
      'coupon.discountLabel': 'Discount ({pct}%)',
      'coupon.validating': 'Validating coupon…',
      'coupon.noApi': 'Coupon unavailable right now. Please try again.',
      'country.other': 'Other country',
      'country.unsupported': 'Country not supported',
      'watch.otherModel': 'Other model (specify in notes)',
      'watch.otherBrand': 'Other / not listed',
      'watch.groupOtherBrands': 'Other brands',
      'watch.groupOthers': 'Others',
      'page.checkoutTitle': 'Checkout | Sensor TattooFix — Official Store',
      'page.checkoutDesc': 'Official Sensor TattooFix checkout — PayPal, cards, tracked shipping.',
      'page.checkoutTitleEn': 'Checkout | Sensor TattooFix — Official Store',
      'page.checkoutDescEn': 'Official Sensor TattooFix checkout — PayPal, cards, tracked shipping.',
      'page.checkoutTitleIt': 'Checkout | Sensor TattooFix — Negozio ufficiale',
      'page.checkoutDescIt': 'Checkout ufficiale Sensor TattooFix — PayPal, carte, spedizione tracciata.'
    }
  };

  const PATH_LANGS = ['en', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja'];
  const OVERRIDE_GLOBALS = {
    it: 'STF_I18N_IT',
    de: 'STF_I18N_DE',
    es: 'STF_I18N_ES',
    pl: 'STF_I18N_PL',
    sl: 'STF_I18N_SL',
    fr: 'STF_I18N_FR',
    nl: 'STF_I18N_NL',
    sv: 'STF_I18N_SV',
    no: 'STF_I18N_NO',
    fi: 'STF_I18N_FI',
    ja: 'STF_I18N_JA'
  };

  function isComPtPath() {
    if (window.STF_PAGE_LANG?.isComPtPath) return !!window.STF_PAGE_LANG.isComPtPath();
    const h = String(location.hostname || '').toLowerCase();
    const com = h === 'sensortattoofix.com' || h === 'www.sensortattoofix.com';
    const p = location.pathname;
    return com && (p === '/pt' || p.indexOf('/pt/') === 0);
  }

  function ensureExtraStrings() {
    if (typeof window === 'undefined') return;
    for (const [lang, globalName] of Object.entries(OVERRIDE_GLOBALS)) {
      if (!STRINGS[lang] && window[globalName]) {
        STRINGS[lang] = Object.assign({}, STRINGS.en, window[globalName]);
      }
    }
  }

  function ensureItStrings() {
    ensureExtraStrings();
  }

  function checkoutTitleKey(lang) {
    const map = {
      it: 'page.checkoutTitleIt',
      de: 'page.checkoutTitleDe',
      es: 'page.checkoutTitleEs',
      pl: 'page.checkoutTitlePl',
      sl: 'page.checkoutTitleSl',
      fr: 'page.checkoutTitleFr',
      nl: 'page.checkoutTitleNl',
      sv: 'page.checkoutTitleSv',
      no: 'page.checkoutTitleNo',
      fi: 'page.checkoutTitleFi',
      ja: 'page.checkoutTitleJa'
    };
    return map[lang] || 'page.checkoutTitleEn';
  }

  function checkoutDescKey(lang) {
    const map = {
      it: 'page.checkoutDescIt',
      de: 'page.checkoutDescDe',
      es: 'page.checkoutDescEs',
      pl: 'page.checkoutDescPl',
      sl: 'page.checkoutDescSl',
      fr: 'page.checkoutDescFr',
      nl: 'page.checkoutDescNl',
      sv: 'page.checkoutDescSv',
      no: 'page.checkoutDescNo',
      fi: 'page.checkoutDescFi',
      ja: 'page.checkoutDescJa'
    };
    return map[lang] || 'page.checkoutDescEn';
  }

  function storeMetaDescKey(lang) {
    const map = {
      it: 'store.metaDescIt',
      de: 'store.metaDescDe',
      es: 'store.metaDescEs',
      pl: 'store.metaDescPl',
      sl: 'store.metaDescSl',
      fr: 'store.metaDescFr',
      nl: 'store.metaDescNl',
      sv: 'store.metaDescSv',
      no: 'store.metaDescNo',
      fi: 'store.metaDescFi',
      ja: 'store.metaDescJa'
    };
    return map[lang] || 'store.metaDescEn';
  }

  function ondeComprarTitleKey(lang) {
    const map = {
      it: 'ondeComprar.pageTitleIt',
      de: 'ondeComprar.pageTitleDe',
      es: 'ondeComprar.pageTitleEs',
      pl: 'ondeComprar.pageTitlePl',
      sl: 'ondeComprar.pageTitleSl',
      fr: 'ondeComprar.pageTitleFr',
      nl: 'ondeComprar.pageTitleNl',
      sv: 'ondeComprar.pageTitleSv',
      no: 'ondeComprar.pageTitleNo',
      fi: 'ondeComprar.pageTitleFi',
      ja: 'ondeComprar.pageTitleJa'
    };
    if (lang === 'pt') return 'ondeComprar.pageTitle';
    return map[lang] || 'ondeComprar.pageTitleEn';
  }

  function ondeComprarMetaDescKey(lang) {
    const map = {
      it: 'ondeComprar.metaDescIt',
      de: 'ondeComprar.metaDescDe',
      es: 'ondeComprar.metaDescEs',
      pl: 'ondeComprar.metaDescPl',
      sl: 'ondeComprar.metaDescSl',
      fr: 'ondeComprar.metaDescFr',
      nl: 'ondeComprar.metaDescNl',
      sv: 'ondeComprar.metaDescSv',
      no: 'ondeComprar.metaDescNo',
      fi: 'ondeComprar.metaDescFi',
      ja: 'ondeComprar.metaDescJa'
    };
    if (lang === 'pt') return 'ondeComprar.metaDesc';
    return map[lang] || 'ondeComprar.metaDescEn';
  }

  function ondeComprarIntroKey(lang) {
    return lang === 'pt' ? 'ondeComprar.intro' : 'ondeComprar.introEn';
  }

  function ondeComprarNavAboutKey(lang) {
    return lang === 'pt' ? 'ondeComprar.navAbout' : 'ondeComprar.navAboutEn';
  }

  function ondeComprarPayCardKey(lang) {
    return lang === 'pt' ? 'ondeComprar.payCard' : 'ondeComprar.payCardEn';
  }

  function ondeComprarPaymentsAriaKey(lang) {
    return lang === 'pt' ? 'ondeComprar.paymentsAria' : 'ondeComprar.paymentsAriaEn';
  }

  function ondeComprarTrustKey(lang) {
    return lang === 'pt' ? 'ondeComprar.trust' : 'ondeComprar.trustEn';
  }

  function ondeComprarBadgeKey(lang) {
    return lang === 'pt' ? 'ondeComprar.badge' : 'ondeComprar.badgeIntl';
  }

  function isComHost() {
    const h = String(location.hostname || '').toLowerCase();
    return (h === 'sensortattoofix.com' || h === 'www.sensortattoofix.com');
  }

  function getPathLang() {
    const path = location.pathname;
    if (path === '/pt' || path.includes('/pt/')) return 'pt';
    for (const lang of ['it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja']) {
      if (path.includes(`/${lang}/`) || path === `/${lang}`) return lang;
    }
    if (isComHost()) return 'en';
    if (path.includes('/en/')) return 'en';
    return 'pt';
  }

  function getLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && PATH_LANGS.includes(q)) return q;
    return getPathLang();
  }

  function isEn() {
    return getLang() === 'en';
  }

  function isIt() {
    return getLang() === 'it';
  }

  function isDe() { return getLang() === 'de'; }
  function isEs() { return getLang() === 'es'; }
  function isPl() { return getLang() === 'pl'; }
  function isSl() { return getLang() === 'sl'; }
  function isFr() { return getLang() === 'fr'; }
  function isNl() { return getLang() === 'nl'; }
  function isSv() { return getLang() === 'sv'; }
  function isNo() { return getLang() === 'no'; }
  function isFi() { return getLang() === 'fi'; }
  function isJa() { return getLang() === 'ja'; }

  /** True for non-BR UI shells — includes .com /pt/ (Portugal INT). */
  function isLocalized() {
    if (isComPtPath()) return true;
    return getLang() !== 'pt';
  }

  function checkoutMarket() {
    const raw = String(document.body?.dataset?.checkoutMarket || '').toLowerCase();
    if (raw === 'br' || raw === 'intl') return raw;
    if (document.body?.classList?.contains('checkout-page-intl')) return 'intl';
    if (isLocalized()) return 'intl';
    return 'br';
  }

  function checkoutCartDeviceKind() {
    try {
      const items = JSON.parse(localStorage.getItem('stf_cart') || '[]');
      if (!Array.isArray(items) || !items.length) return 'smartwatch';
      let sawBand = false;
      let sawWatch = false;
      items.forEach((item) => {
        if (!item || item.aggregated || item.requiresSmartwatch === false) return;
        const type = String(item.deviceType || item.watchKind || '').toLowerCase();
        const hay = [item.productId, item.slug, item.name].filter(Boolean).join(' ');
        if (type === 'smartband' || type === 'band' || /smartband/i.test(hay)) sawBand = true;
        else sawWatch = true;
      });
      if (sawBand && !sawWatch) return 'smartband';
      if (sawWatch && !sawBand) return 'smartwatch';
      return 'all';
    } catch {
      return 'smartwatch';
    }
  }

  function isIntlCheckoutShell() {
    return checkoutMarket() === 'intl';
  }

  function setLang(lang) {
    const htmlLang = { pt: 'pt-BR', en: 'en', it: 'it', de: 'de', es: 'es', pl: 'pl', sl: 'sl', fr: 'fr', nl: 'nl', sv: 'sv', no: 'no', fi: 'fi', ja: 'ja' };
    const l = PATH_LANGS.includes(lang) ? lang : (lang === 'pt' ? 'pt' : 'en');
    try { sessionStorage.setItem('stf_lang', l); } catch (e) { /* ignore */ }
    document.documentElement.lang = (l === 'pt' && isComPtPath()) ? 'pt-PT' : (htmlLang[l] || l);
    return l;
  }

  function t(key, vars) {
    const lang = getLang();
    ensureExtraStrings();
    let s = null;
    if (lang === 'pt' && isComPtPath() && window.STF_I18N_PT_EU && window.STF_I18N_PT_EU[key]) {
      s = window.STF_I18N_PT_EU[key];
    }
    if (!s) s = STRINGS[lang]?.[key];
    if (!s && ['de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja'].includes(lang)) s = STRINGS.en?.[key];
    if (!s && lang === 'it') s = STRINGS.en?.[key];
    if (!s) s = STRINGS.pt[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
      });
    }
    return s;
  }

  function setLabelText(label, key, forceRequired) {
    if (!label) return;
    const input = label.querySelector('input,select,textarea,button');
    const required = forceRequired || label.dataset.i18nRequired === '1' || !!label.querySelector('[required]');
    const suffix = required ? ' *' : '';
    const text = t(key) + suffix;
    if (!input) {
      label.textContent = text;
      return;
    }
    // Keep wrappers (phone dial + input). Only clear direct text nodes.
    [...label.childNodes].forEach((node) => {
      if (node.nodeType === 3) label.removeChild(node);
    });
    if (input.parentElement === label) {
      label.insertBefore(document.createTextNode(text), input);
    } else {
      input.setAttribute('aria-label', text);
      if (input.tagName !== 'SELECT' && 'placeholder' in input) input.placeholder = text;
    }
  }

  function fieldLabelText(key, required) {
    return t(key) + (required ? ' *' : '');
  }

  /** Labels dentro do campo (placeholder) — PT e EN/IT; never destroy nested controls */
  function applyCheckoutFormPlaceholders() {
    const intlShell = isIntlCheckoutShell();
    document.querySelectorAll('[data-i18n-label]').forEach((label) => {
      // CPF is BR-only — never promote it on intl shell
      if (label.id === 'cpf-label' && (intlShell || isLocalized())) return;
      // Wrong-market address blocks must stay untouched (IT used to ship with address-br)
      if (intlShell && label.closest('#address-br, #payment-options-br')) return;
      if (!intlShell && label.closest('#address-intl') && document.getElementById('address-intl')?.hidden) {
        // Still ok to set placeholders for when BR user switches country
      }
      const key = label.dataset.i18nLabel;
      if (!key) return;
      const control = label.querySelector('input,select,textarea');
      if (!control) return;
      const required = label.dataset.i18nRequired === '1' || !!control.required;
      const text = fieldLabelText(key, required);
      label.classList.add('checkout-infield');
      // Never destroy nested wrappers (phone dial badge lives beside the input).
      [...label.childNodes].forEach((node) => {
        if (node.nodeType === 3) label.removeChild(node);
      });
      if (control.tagName === 'SELECT') {
        const placeholderOpt = control.querySelector('option[value=""]');
        if (placeholderOpt) placeholderOpt.textContent = text;
        control.setAttribute('aria-label', text);
      } else {
        control.placeholder = text;
        control.setAttribute('aria-label', text);
      }
    });

    applyText('#senha-label-text', 'account.password');
    setPlaceholder('#checkout-senha', 'account.passwordPh');
    document.querySelectorAll('.checkout-account-block .checkout-field-label').forEach((el) => {
      const row = el.closest('.checkout-field');
      if (row?.querySelector('#checkout-login-email')) el.textContent = t('account.loginEmail');
      if (row?.querySelector('#checkout-login-senha')) el.textContent = t('account.passwordShort');
    });
    setPlaceholder('#checkout-login-email', 'account.loginEmailPh');
    setPlaceholder('#checkout-login-senha', 'account.loginPasswordPh');
    document.querySelectorAll('.checkout-password-toggle').forEach((btn) => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-label', pressed ? t('account.hidePassword') : t('account.showPassword'));
    });
  }

  function setPlaceholder(sel, key) {
    const el = document.querySelector(sel);
    if (el) el.placeholder = t(key);
  }

  function applyText(sel, key) {
    const el = document.querySelector(sel);
    if (el && key) el.textContent = t(key);
  }

  function applyHtml(sel, key, vars) {
    const el = document.querySelector(sel);
    if (el && key) el.innerHTML = t(key, vars);
  }

  function inLangDir() {
    if (isComHost()) return true;
    return PATH_LANGS.some((l) => location.pathname.includes(`/${l}/`));
  }

  function inEnDir() {
    if (isComHost() && !['pt', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi'].some((l) => location.pathname.includes(`/${l}/`))) return true;
    return location.pathname.includes('/en/');
  }

  function inItDir() {
    return location.pathname.includes('/it/');
  }

  function langDirFor(lang) {
    if (lang === 'pt') return isComPtPath() ? 'pt/' : '';
    return `${lang}/`;
  }

  function inDirFor(lang) {
    if (lang === 'en' && isComHost()) {
      return !['pt', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi'].some((l) => location.pathname.includes(`/${l}/`));
    }
    if (lang === 'pt') return isComPtPath() || (!isComHost() && !PATH_LANGS.some((l) => location.pathname.includes(`/${l}/`)));
    return location.pathname.includes(`/${lang}/`);
  }

  function assetPrefix() {
    return inLangDir() ? '../' : '';
  }

  function pageHref(page) {
    const lang = getLang();
    if (lang === 'pt' && !isComPtPath()) {
      if (page === 'index') return 'index.html';
      return `${page}.html`;
    }
    const file = page === 'index' ? 'index.html' : `${page}.html`;
    if (lang === 'pt' && isComPtPath()) return file;
    return inDirFor(lang) ? file : langDirFor(lang) + file;
  }

  function langQuery() {
    if (inLangDir()) return '';
    const lang = getLang();
    if (lang === 'pt') return '';
    const param = `lang=${lang}`;
    return location.search ? `&${param}` : `?${param}`;
  }

  function lojaHref() {
    return pageHref('loja');
  }

  function accountHref() {
    return pageHref('minha-conta');
  }

  function comprarPageHref() {
    return pageHref('comprar');
  }

  function applyShellDom() {
    if (!isLocalized()) return;
    applyText('.logo-tagline', 'brand.tagline');
    const cartLink = document.querySelector('.cart-nav-link');
    if (cartLink) {
      const badge = cartLink.querySelector('[data-cart-badge]');
      const count = badge ? badge.textContent : '0';
      const hidden = badge ? badge.hidden : true;
      cartLink.href = comprarPageHref();
      cartLink.innerHTML = `<i class="fas fa-shopping-cart" aria-hidden="true"></i><span class="nav-ico-label">${t('nav.cart')}</span><span data-cart-badge class="cart-badge"${hidden ? ' hidden' : ''}>${count}</span>`;
      cartLink.setAttribute('aria-label', t('nav.cart'));
      cartLink.setAttribute('title', t('nav.cart'));
      window.STF_CART?.initBadges?.();
    }
    const shopLink = document.querySelector('.checkout-nav a[href*="loja"]:not(.cart-nav-link)');
    if (shopLink) {
      shopLink.href = lojaHref();
      shopLink.innerHTML = `<i class="fas fa-store"></i> ${t('store.title')}`;
    }
    const backLink = document.querySelector('.checkout-nav a[href*="index"]:not([href*="#"])');
    if (backLink) {
      backLink.href = pageHref('index');
      backLink.innerHTML = `<i class="fas fa-arrow-left" aria-hidden="true"></i><span class="nav-ico-label">${t('nav.home')}</span>`;
      backLink.setAttribute('aria-label', t('nav.home'));
      backLink.setAttribute('title', t('nav.home'));
    }
    const footer = document.querySelector('[data-site-footer]');
    if (footer) footer.dataset.lang = getLang();
    if (typeof window.STF_FOOTER?.refreshAll === 'function') window.STF_FOOTER.refreshAll();
    if (window.STF_ACCOUNT?.initNav) window.STF_ACCOUNT.initNav();
  }

  /** Align with Worker resolveAbroadChargeCurrency — never CH→CHF when CHF not in registry. */
  const CHARGEABLE_CURRENCIES = new Set(['USD', 'EUR', 'SEK', 'NOK', 'PLN', 'GBP']);

  function resolveCheckoutChargeCurrency() {
    try {
      const list = window.STF_STORE_CONFIG?.intlCurrencies
        || window.CHECKOUT_CONFIG?.intlCurrencies
        || null;
      const pais = String(document.getElementById('pais-code')?.value || '').trim().toUpperCase();
      if (pais && pais !== 'BR' && Array.isArray(list)) {
        for (const row of list) {
          if (!row || row.active === false) continue;
          const countries = (row.countries || []).map((x) => String(x).toUpperCase());
          if (countries.includes(pais) && row.code) {
            const cur = String(row.code).toUpperCase();
            return CHARGEABLE_CURRENCIES.has(cur) ? cur : 'USD';
          }
        }
        // Country outside registry (CH, CL, …) → USD, same as Worker.
        return 'USD';
      }
      if (pais && pais !== 'BR' && window.STF_MONEY?.currencyForCountry) {
        const fromCountry = String(window.STF_MONEY.currencyForCountry(pais) || '').toUpperCase();
        if (CHARGEABLE_CURRENCIES.has(fromCountry)) return fromCountry;
        if (fromCountry && fromCountry !== 'BRL') return 'USD';
      }
      if (window.STF_MONEY?.currencyForLang) {
        const fromLang = String(window.STF_MONEY.currencyForLang(getLang()) || '').toUpperCase();
        if (CHARGEABLE_CURRENCIES.has(fromLang)) return fromLang;
      }
    } catch (_) { /* ignore */ }
    const lang = getLang();
    if (lang === 'sv') return 'SEK';
    if (lang === 'no') return 'NOK';
    if (lang === 'pl') return 'PLN';
    if (['it', 'de', 'es', 'sl', 'fr', 'nl', 'fi'].includes(lang)) return 'EUR';
    return 'USD';
  }

  /** Atualiza copy de cobrança Stripe/PayPal para a moeda exibida no total. */
  function applyPayCurrencyCopy(currency) {
    const cur = String(currency || resolveCheckoutChargeCurrency() || 'USD').toUpperCase();
    const intlStripe = document.querySelector('.payment-option-stripe');
    if (intlStripe) {
      const small = intlStripe.querySelector('small');
      if (small) small.textContent = t('pay.stripeHint', { currency: cur });
    }
    const intlPaypal = document.querySelector('#payment-options-intl .payment-option-paypal')
      || document.querySelector('.payment-option-paypal');
    if (intlPaypal) {
      const small = intlPaypal.querySelector('small');
      if (small) {
        small.textContent = t('pay.paypalHintUsd', { currency: cur }) || t('pay.paypalHint', { currency: cur });
      }
    }
    const noticeIntl = document.getElementById('payment-notice-intl');
    if (noticeIntl && !noticeIntl.hidden && !noticeIntl.dataset.stfLocked) {
      const key = noticeIntl.dataset.stfNoticeKey || 'pay.noticeIntlEmbedded';
      noticeIntl.innerHTML = `<i class="fas fa-info-circle"></i> ${t(key, { currency: cur })}`;
    }
    return cur;
  }

  function applyCheckoutDom() {
    applyCheckoutFormPlaceholders();

    if (!isLocalized()) return;

    document.title = t(checkoutTitleKey(getLang()));
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = t(checkoutDescKey(getLang()));

    applyText('.logo-tagline', 'brand.tagline');

    const cartLink = document.querySelector('.cart-nav-link');
    if (cartLink) {
      const badge = cartLink.querySelector('[data-cart-badge]');
      const count = badge ? badge.textContent : '0';
      const hidden = badge ? badge.hidden : true;
      cartLink.href = comprarPageHref();
      cartLink.innerHTML = `<i class="fas fa-shopping-cart" aria-hidden="true"></i><span class="nav-ico-label">${t('nav.cart')}</span><span data-cart-badge class="cart-badge"${hidden ? ' hidden' : ''}>${count}</span>`;
      cartLink.setAttribute('aria-label', t('nav.cart'));
      cartLink.setAttribute('title', t('nav.cart'));
      window.STF_CART?.initBadges?.();
    }
    const addMore = document.querySelector('.cart-add-more');
    if (addMore) addMore.href = lojaHref();
    const backLink = document.querySelector('.checkout-nav a[href*="index"]');
    if (backLink) {
      backLink.href = pageHref('index');
      backLink.innerHTML = `<i class="fas fa-arrow-left" aria-hidden="true"></i><span class="nav-ico-label">${t('nav.back')}</span>`;
      backLink.setAttribute('aria-label', t('nav.back'));
      backLink.setAttribute('title', t('nav.back'));
    }

    const cartTitle = document.querySelector('.cart-sidebar-title');
    if (cartTitle) cartTitle.innerHTML = `<i class="fas fa-shopping-cart"></i> ${t('cart.title')}`;
    applyText('.cart-add-more', 'cart.addMore');
    const skipWrap = document.getElementById('self-test-pay-wrap');
    const skipBtn = document.getElementById('btn-skip-test-pay');
    if (skipWrap && !skipWrap.hidden && skipBtn) {
      skipBtn.innerHTML = `<i class="fas fa-flask"></i> ${t('selfTest.btn')}`;
      applyText('.self-test-pay-hint', 'selfTest.hint');
    }
    applyText('.checkout-summary .summary-row:nth-child(1) > span:first-child', 'summary.subtotal');
    applyText('.checkout-summary .summary-row.total > span:first-child', 'summary.total');
    applyText('.checkout-sticky-total-label', 'summary.total');
    applyText('#summary-shipping-label', 'summary.shipping');
    applyText('#summary-paypal-label', 'summary.paypalFee');
    if (window.STF_SITE?.isIntlHost?.() || /\.sensortattoofix\.com$/i.test(location.hostname)) {
      const paypalRow = document.getElementById('summary-paypal-row');
      if (paypalRow) {
        paypalRow.hidden = true;
        paypalRow.setAttribute('hidden', '');
      }
    }
    applyText('.checkout-coupon-label', 'coupon.label');
    applyText('#btn-apply-coupon', 'coupon.apply');
    setPlaceholder('#coupon-code', 'coupon.placeholder');

    const trust = document.querySelectorAll('.checkout-trust span');
    if (trust[0]) trust[0].innerHTML = `<i class="fas fa-lock"></i> ${t('trust.securePay')}`;
    if (trust[1]) trust[1].innerHTML = `<i class="fas fa-truck"></i> ${t('trust.shipping')}`;
    if (trust[2]) trust[2].innerHTML = `<i class="fas fa-envelope"></i> ${t('trust.email')}`;
    for (let i = 3; i < trust.length; i++) trust[i].remove();
    document.querySelector('.checkout-trust-note')?.remove();

    const stepLabels = { 1: 'step.data', 2: 'step.payment', 3: 'step.confirm' };
    document.querySelectorAll('.step-indicator[data-step]').forEach((ind) => {
      const n = ind.dataset.step;
      const key = stepLabels[n];
      if (!key) return;
      const num = ind.querySelector('span')?.textContent || n;
      ind.innerHTML = `<span>${num}</span> ${t(key)}`;
    });

    applyText('.checkout-step[data-step="1"] .checkout-step-head h3', 'section.yourData');
    applyText('.checkout-step[data-step="1"] > h3', 'section.shippingDest');
    applyText('#smartwatch-hint', checkoutCartDeviceKind() === 'smartband' ? 'form.bandHint' : 'form.watchHint');
    applyText('#observacoes-measure-title', 'form.observacoesMeasureTitle');
    applyText('#observacoes-measure-hint', 'form.observacoesMeasureHint');
    const obsHelp = document.getElementById('observacoes-help-tip');
    if (obsHelp) obsHelp.setAttribute('aria-label', t('form.observacoesHelpAria'));
    applyText('.checkout-account-title', 'account.checkoutTitle');
    applyText('.shipping-options-title', 'section.chooseShipping');
    applyText('.checkout-step[data-step="2"] h3', 'pay.title');

    const loggedP = document.querySelector('#account-logged-wrap > p:first-child');
    if (loggedP) {
      const name = document.getElementById('account-logged-name')?.textContent || t('nav.guest');
      loggedP.innerHTML = `<i class="fas fa-user-check"></i> ${t('account.logged', { name: `<strong id="account-logged-name">${name}</strong>` })}`;
    }
    const ordersHint = document.querySelector('#account-logged-wrap .checkout-hint');
    if (ordersHint) {
      ordersHint.innerHTML = `${t('account.ordersAt')} <a href="${accountHref()}">${t('account.myAccount')}</a>.`;
    }

    document.querySelectorAll('[data-checkout-account-tab]').forEach((btn) => {
      const mode = btn.getAttribute('data-checkout-account-tab');
      btn.textContent = mode === 'login' ? t('account.tabLogin') : t('account.tabRegister');
    });
    applyText('#checkout-account-register .account-check span', 'account.createCheck');
    applyText('#checkout-account-login .checkout-hint', 'account.loginHint');
    const loginBtn = document.getElementById('btn-checkout-login');
    if (loginBtn) loginBtn.innerHTML = `<i class="fas fa-sign-in-alt"></i> ${t('account.loginBtn')}`;

    setPlaceholder('[name="telefone"]', 'form.whatsapp');
    setPlaceholder('#rua-intl', 'form.streetIntlPh');
    setPlaceholder('#uf-intl', 'form.stateIntlPh');
    setPlaceholder('#observacoes', 'form.notesPhDefault');

    const band = checkoutCartDeviceKind() === 'smartband';
    const watchBrandSelect = document.getElementById('smartwatch-brand-select');
    if (watchBrandSelect?.options[0]) watchBrandSelect.options[0].textContent = t(band ? 'form.bandBrandSelect' : 'form.watchBrandSelect');
    const watchSelect = document.getElementById('smartwatch-select');
    if (watchSelect?.options[0]) watchSelect.options[0].textContent = t(band ? 'form.bandSelect' : 'form.watchSelect');

    const payCur = resolveCheckoutChargeCurrency();
    const payBrCard = document.querySelector('#payment-options-br .payment-option');
    if (payBrCard) {
      const strong = payBrCard.querySelector('strong');
      const small = payBrCard.querySelector('small');
      if (strong) strong.textContent = t('pay.cardBr');
      if (small) small.textContent = t('pay.cardBrHint');
    }
    const intlCard = document.querySelector('.payment-option-intl-card');
    if (intlCard) {
      const strong = intlCard.querySelector('strong');
      const small = intlCard.querySelector('small');
      if (strong) strong.textContent = t('pay.intlCard');
      if (small) small.textContent = t('pay.intlCardHint');
    }
    const intlStripe = document.querySelector('.payment-option-stripe');
    if (intlStripe) {
      const strong = intlStripe.querySelector('strong');
      const small = intlStripe.querySelector('small');
      if (strong) strong.textContent = t('pay.stripe') || strong.textContent;
      if (small) small.textContent = t('pay.stripeHint', { currency: payCur });
    }
    const intlPaypal = document.querySelector('.payment-option-paypal');
    if (intlPaypal) {
      const strong = intlPaypal.querySelector('strong');
      const small = intlPaypal.querySelector('small');
      if (strong) strong.textContent = t('pay.paypal');
      if (small) small.textContent = t('pay.paypalHintUsd', { currency: payCur }) || t('pay.paypalHint', { currency: payCur });
    }

    const noticeBr = document.getElementById('payment-notice-br');
    if (noticeBr) noticeBr.innerHTML = `<i class="fas fa-info-circle"></i> ${t('pay.noticeBr')}`;
    const noticeIntl = document.getElementById('payment-notice-intl');
    if (noticeIntl) {
      noticeIntl.innerHTML = `<i class="fas fa-info-circle"></i> ${t('pay.noticeIntlEmbedded', { currency: payCur })}`;
    }

    const orderLabel = document.querySelector('.pix-amount-label');
    if (orderLabel) orderLabel.childNodes[0].textContent = t('summary.totalLabel') + ' ';
    const orderP = document.querySelector('#payment-panel > p');
    if (orderP && orderP.querySelector('#order-id')) {
      orderP.childNodes[0].textContent = t('summary.order') + ' ';
    }

    applyText('#btn-next .btn-checkout-label', 'btn.continue');
    applyText('#btn-back .btn-checkout-label', 'btn.back');
    applyText('#btn-pay .btn-checkout-label', 'btn.pay');
    applyText('#btn-copy-pix', 'btn.copyPix');
    applyText('#card-pay-link', 'btn.openCard');
    applyText('#paypal-pay-link', 'btn.payPaypal');
    applyText('#confirm-title', 'title.orderRegistered');
    applyText('#confirm-hint', 'confirm.hint');
    applyText('#shipping-hint', 'shipping.hint');
    applyText('#paypal-ui .card-pay-text', 'paypal.redirect');

    const shippingOpts = document.getElementById('shipping-options');
    if (shippingOpts) shippingOpts.setAttribute('aria-label', t('shipping.optionsAria'));

    const footer = document.querySelector('[data-site-footer]');
    if (footer) footer.dataset.lang = getLang();
  }

  function applyLojaDom() {
    if (!isLocalized()) return;
    document.title = t('store.title') + ' | Sensor TattooFix';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content = t(storeMetaDescKey(getLang()));
    }
    applyText('.logo-tagline', 'brand.tagline');
    applyText('h1.section-title', 'store.title');
    applyText('.loja-marketplaces-label', 'store.alsoOnLabel');
    applyText('.loja-mp-badge.store-ml span', 'store.mp.ml');
    applyText('.loja-mp-badge.store-shopee span', 'store.mp.shopee');
    applyText('.loja-mp-badge.store-tiktok span', 'store.mp.tiktok');
    applyText('.loja-mp-badge.store-amazon span', 'store.mp.amazon');
    const intro = document.querySelector('.loja-intro[data-store-price-tag]');
    if (intro) {
      intro.setAttribute('data-store-price-frete-line', t('store.lojaFreteShort'));
      intro.setAttribute('data-store-price-suffix', t('store.lojaPriceSuffix'));
    }
    const cartLink = document.querySelector('.cart-nav-link');
    if (cartLink) {
      const badge = cartLink.querySelector('[data-cart-badge]');
      cartLink.href = comprarPageHref();
      cartLink.innerHTML = `<i class="fas fa-shopping-cart" aria-hidden="true"></i><span class="nav-ico-label">${t('nav.cart')}</span>`;
      cartLink.setAttribute('aria-label', t('nav.cart'));
      cartLink.setAttribute('title', t('nav.cart'));
      if (badge) {
        cartLink.appendChild(badge);
      } else {
        const span = document.createElement('span');
        span.setAttribute('data-cart-badge', '');
        span.className = 'cart-badge';
        span.hidden = true;
        span.textContent = '0';
        cartLink.appendChild(span);
      }
      window.STF_CART?.initBadges?.();
    }
    const footer = document.querySelector('[data-site-footer]');
    if (footer) footer.dataset.lang = getLang();
    const back = document.querySelector('.nav-links a[href*="index"]');
    if (back) {
      back.href = pageHref('index');
      back.innerHTML = `<i class="fas fa-arrow-left" aria-hidden="true"></i><span class="nav-ico-label">${t('nav.home')}</span>`;
      back.setAttribute('aria-label', t('nav.home'));
      back.setAttribute('title', t('nav.home'));
    }
    const grid = document.getElementById('loja-grid');
    if (grid?.querySelector('.fa-spinner')) {
      grid.innerHTML = `<p class="conta-empty"><i class="fas fa-spinner fa-spin"></i> ${t('store.loading')}</p>`;
    }
  }

  function applyOndeComprarDom() {
    const lang = getLang();
    if (lang === 'pt') return;

    document.title = t(ondeComprarTitleKey(lang));
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = t(ondeComprarMetaDescKey(lang));

    const aboutLink = document.querySelector('.site-nav a[href*="#produtos"]');
    if (aboutLink) aboutLink.innerHTML = `<i class="fas fa-info-circle"></i> ${t(ondeComprarNavAboutKey(lang))}`;

    const badge = document.querySelector('.onde-comprar-hero .badge');
    if (badge) badge.textContent = t(ondeComprarBadgeKey(lang));

    const h1 = document.querySelector('.onde-comprar-hero h1');
    if (h1) h1.textContent = lang === 'pt' ? t('ondeComprar.h1') : t('store.title');

    const intro = document.querySelector('.onde-comprar-intro');
    if (intro) intro.innerHTML = t(ondeComprarIntroKey(lang));

    const storeTitle = document.querySelector('.store-official-head strong');
    if (storeTitle) storeTitle.textContent = t('store.title');

    const paymentsAria = document.querySelector('.store-official-payments');
    if (paymentsAria) paymentsAria.setAttribute('aria-label', t(ondeComprarPaymentsAriaKey(lang)));

    document.querySelectorAll('.store-pay-item .fa-credit-card').forEach((icon) => {
      const label = icon.closest('.store-pay-item')?.querySelector('.store-pay-label');
      if (label) label.textContent = t(ondeComprarPayCardKey(lang));
    });

    const shippingLine = document.querySelector('[data-store-shipping-line]');
    if (shippingLine) shippingLine.textContent = t('store.shippingChannelsIntl') || t('store.freteLine');

    const trust = document.querySelector('.onde-comprar-trust');
    if (trust) trust.innerHTML = `<i class="fas fa-star" aria-hidden="true"></i> ${t(ondeComprarTrustKey(lang))}`;

    const storeBar = document.querySelector('.store-official-bar');
    if (storeBar) {
      const utm = storeBar.href.includes('?') ? storeBar.href.slice(storeBar.href.indexOf('?')) : '';
      storeBar.href = lojaHref() + utm;
    }

    const footer = document.querySelector('[data-site-footer]');
    if (footer) footer.dataset.lang = lang;
    if (typeof window.STF_FOOTER?.refreshAll === 'function') window.STF_FOOTER.refreshAll();
  }

  function applyContaDom() {
    if (!isLocalized()) return;

    document.title = t('conta.pageTitle');
    applyText('.logo-tagline', 'brand.tagline');

    const whereBuy = document.querySelector('.checkout-nav a[href*="onde-comprar"], .checkout-nav a[href*="index"]');
    if (whereBuy && whereBuy.getAttribute('href')?.includes('onde-comprar')) {
      whereBuy.innerHTML = `<i class="fas fa-shopping-bag"></i> ${t('nav.whereBuy')}`;
      whereBuy.href = pageHref('index') + '#onde-comprar';
    }
    const home = document.querySelector('.checkout-nav a[href*="index"]:not([href*="#"])');
    if (home) {
      home.href = pageHref('index');
      home.innerHTML = `<i class="fas fa-arrow-left"></i> ${t('nav.home')}`;
    }

    const h1 = document.querySelector('#conta-login h1');
    if (h1) h1.innerHTML = `<i class="fas fa-user"></i> ${t('conta.title')}`;
    applyText('#conta-login .admin-intro', 'conta.intro');

    document.querySelectorAll('[data-conta-tab]').forEach((btn) => {
      const mode = btn.getAttribute('data-conta-tab');
      btn.textContent = mode === 'login' ? t('conta.tabLogin') : t('conta.tabRegister');
    });

    const loginForm = document.getElementById('conta-login-form');
    if (loginForm) {
      setLabelText(loginForm.querySelector('label:has([name="email"])'), 'conta.email');
      setLabelText(loginForm.querySelector('label:has([name="password"])'), 'conta.password');
      const btn = loginForm.querySelector('button[type="submit"]');
      if (btn) btn.textContent = t('conta.btnLogin');
    }

    const regForm = document.getElementById('conta-register-form');
    if (regForm) {
      setLabelText(regForm.querySelector('label:has([name="nome"])'), 'conta.fullName', true);
      setLabelText(regForm.querySelector('label:has([name="email"])'), 'conta.email', true);
      setLabelText(regForm.querySelector('label:has([name="telefone"])'), 'conta.whatsapp', true);
      setLabelText(regForm.querySelector('label:has([name="cpf"])'), 'conta.cpf', true);
      setLabelText(regForm.querySelector('label:has([name="password"])'), 'conta.passwordRegister', true);
      const cpfSmall = regForm.querySelector('label:has([name="cpf"]) small');
      if (cpfSmall) cpfSmall.textContent = t('conta.cpfOptional');
      const btn = regForm.querySelector('button[type="submit"]');
      if (btn) btn.textContent = t('conta.btnRegister');
    }

    const forgotForm = document.getElementById('conta-forgot-form');
    if (forgotForm) {
      applyText('#conta-forgot-form > .admin-meta', 'conta.forgotIntro');
      setLabelText(forgotForm.querySelector('label:has([name="email"])'), 'conta.email');
      const btn = forgotForm.querySelector('button[type="submit"]');
      if (btn) btn.textContent = t('conta.forgotBtn');
      forgotForm.querySelectorAll('[data-conta-show="login"]').forEach((el) => {
        el.textContent = t('conta.backToLogin');
      });
    }

    const resetForm = document.getElementById('conta-reset-form');
    if (resetForm) {
      applyText('#conta-reset-form > .admin-meta', 'conta.resetIntro');
      setLabelText(resetForm.querySelector('label:has([name="password"])'), 'conta.newPassword');
      setLabelText(resetForm.querySelector('label:has([name="passwordConfirm"])'), 'conta.confirmPassword');
      const btn = resetForm.querySelector('button[type="submit"]');
      if (btn) btn.textContent = t('conta.btnResetPassword');
      resetForm.querySelectorAll('[data-conta-show="login"]').forEach((el) => {
        el.textContent = t('conta.backToLogin');
      });
    }

    document.querySelectorAll('[data-conta-show="forgot"]').forEach((el) => {
      el.textContent = t('conta.forgotLink');
    });

    const panelH1 = document.querySelector('#conta-panel .admin-panel-header h1');
    if (panelH1) {
      const name = document.getElementById('conta-user-name')?.textContent || t('conta.customerDefault');
      panelH1.innerHTML = t('conta.hello', { name: `<span id="conta-user-name">${name}</span>` });
    }

    const logoutBtn = document.getElementById('conta-logout');
    if (logoutBtn) logoutBtn.textContent = t('conta.btnLogout');
    applyText('#conta-panel .admin-meta', 'conta.ordersMeta');

    document.querySelectorAll('[data-conta-panel-tab]').forEach((btn) => {
      const mode = btn.getAttribute('data-conta-panel-tab');
      btn.textContent = mode === 'orders' ? t('conta.tabOrders') : t('conta.tabProfile');
    });

    applyText('#conta-panel-profile > .admin-meta', 'conta.profileIntro');
    const profileForm = document.getElementById('conta-profile-form');
    if (profileForm) {
      const intlAddress = !!profileForm.querySelector('[name="pais"]');
      const sections = profileForm.querySelectorAll('.conta-form-section');
      if (sections[0]) sections[0].textContent = t('conta.sectionPersonal');
      if (sections[1]) sections[1].textContent = t(intlAddress ? 'conta.sectionAddressIntl' : 'conta.sectionAddress');
      if (sections[2]) sections[2].textContent = t('conta.sectionPassword');
      const metaPs = profileForm.querySelectorAll('p.admin-meta');
      if (metaPs[0]) metaPs[0].textContent = t('conta.addressHint');
      if (metaPs[1]) metaPs[1].textContent = t('conta.passwordHint');
      setLabelText(profileForm.querySelector('label:has([name="nome"])'), 'conta.fullName', true);
      setLabelText(profileForm.querySelector('label:has([name="email"])'), 'conta.email');
      setLabelText(profileForm.querySelector('label:has([name="telefone"])'), 'conta.whatsapp', true);
      const cpfLabel = profileForm.querySelector('label:has([name="cpf"])');
      if (cpfLabel) {
        setLabelText(cpfLabel, 'conta.cpf', true);
        const cpfSmall = cpfLabel.querySelector('small');
        if (cpfSmall) cpfSmall.textContent = t('conta.cpfOptional');
      }
      if (intlAddress) {
        setLabelText(profileForm.querySelector('label:has([name="pais"])'), 'conta.formCountry', true);
        setLabelText(profileForm.querySelector('label:has([name="cep"])'), 'conta.formZipIntl');
        setLabelText(profileForm.querySelector('label:has([name="rua"])'), 'conta.formStreetIntl', true);
        setLabelText(profileForm.querySelector('label:has([name="numero"])'), 'conta.formAptNumber');
        setLabelText(profileForm.querySelector('label:has([name="cidade"])'), 'conta.formCity');
        setLabelText(profileForm.querySelector('label:has([name="uf"])'), 'conta.formStateIntl');
      } else {
        setLabelText(profileForm.querySelector('label:has([name="cep"])'), 'conta.formCep');
        setLabelText(profileForm.querySelector('label:has([name="rua"])'), 'conta.formStreet');
        setLabelText(profileForm.querySelector('label:has([name="numero"])'), 'conta.formNumber');
        setLabelText(profileForm.querySelector('label:has([name="complemento"])'), 'conta.formComplement');
        setLabelText(profileForm.querySelector('label:has([name="bairro"])'), 'conta.formDistrict');
        setLabelText(profileForm.querySelector('label:has([name="cidade"])'), 'conta.formCity');
        setLabelText(profileForm.querySelector('label:has([name="uf"])'), 'conta.formState');
      }
      setLabelText(profileForm.querySelector('label:has([name="senhaAtual"])'), 'conta.currentPassword');
      setLabelText(profileForm.querySelector('label:has([name="senhaNova"])'), 'conta.newPassword');
      const saveBtn = profileForm.querySelector('button[type="submit"]');
      if (saveBtn) saveBtn.innerHTML = `<i class="fas fa-save"></i> ${t('conta.btnSaveProfile')}`;
    }

    const buyMore = document.querySelector('#conta-panel .btn-primary[href*="loja"]');
    if (buyMore) {
      buyMore.href = lojaHref();
      buyMore.innerHTML = `<i class="fas fa-store"></i> ${t('conta.buyMore')}`;
    }

    const footer = document.querySelector('[data-site-footer]');
    if (footer) footer.dataset.lang = getLang();
  }

  function init() {
    ensureExtraStrings();
    try {
      setLang(getPathLang());
    } catch (e) {
      setLang(getPathLang());
    }
    if (document.body?.classList.contains('checkout-page') && !document.body?.classList.contains('conta-page')) applyCheckoutDom();
    if (document.body?.classList.contains('loja-page')) applyLojaDom();
    if (document.body?.classList.contains('conta-page')) applyContaDom();
    if (document.body?.classList.contains('onde-comprar-page')) applyOndeComprarDom();
    if (document.body?.classList.contains('forum-page')) applyShellDom();
    if (window.STF_ACCOUNT?.initNav && !document.body?.classList.contains('forum-page')) window.STF_ACCOUNT.initNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('stf-config-ready', () => {
    ensureExtraStrings();
    if (document.body?.classList.contains('checkout-page') && !document.body?.classList.contains('conta-page')) applyCheckoutDom();
    if (document.body?.classList.contains('loja-page')) applyLojaDom();
    if (document.body?.classList.contains('conta-page')) applyContaDom();
    if (document.body?.classList.contains('onde-comprar-page')) applyOndeComprarDom();
    if (document.body?.classList.contains('forum-page')) applyShellDom();
  });

  return {
    t, getLang, isEn, isIt, isDe, isEs, isPl, isSl, isFr, isNl, isSv, isNo, isFi, isJa, isLocalized, checkoutMarket, isIntlCheckoutShell, setLang, inEnDir, inItDir, inLangDir, assetPrefix, pageHref, accountHref, comprarPageHref,
    applyCheckoutDom, applyCheckoutFormPlaceholders, applyPayCurrencyCopy, resolveCheckoutChargeCurrency,
    applyLojaDom, applyContaDom, applyOndeComprarDom, applyShellDom,
    langQuery, lojaHref, STRINGS
  };
})();
