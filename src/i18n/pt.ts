import type { TranslationKey } from "./en";

// Portugal Portuguese UI copy, in the formal "o seu" style of the prototype.
export const pt: Record<TranslationKey, string> = {
  "app.name": "Career Coach",
  "nav.workspace": "Área de trabalho",
  "nav.profile": "Perfil profissional",
  "nav.interviews": "Criar perfil",
  "nav.resumes": "Currículos",
  "user.workspace": "Área pessoal",
  "profile.completion": "Progresso do perfil",
  "profile.factsCollected": "{collected} de 5 dados recolhidos",
  "interviews.eyebrow": "Entrevista guiada",
  "interviews.title": "Construa o seu perfil profissional",
  "interviews.subtitle":
    "Conte-nos a sua experiência, uma pergunta de cada vez.",
  "chat.subtitle": "Entrevista profissional",
  "chat.factsPill": "{collected}/5 dados recolhidos",
  "chat.bannerTitle": "Comecemos pelo seu cargo mais recente",
  "chat.bannerBody":
    "Responda por voz ou por escrito. Poderá rever toda a experiência antes de a adicionar ao perfil.",
  "chat.sessionStarted": "Início da sessão",
  "chat.listen": "Ouvir",
  "chat.you": "A sua resposta",
  "chat.placeholder": "Escreva ou use o microfone...",
  "chat.send": "Enviar",
  "chat.enterToSend": "Enter para enviar",
  "chat.demoVoice": "Voz de demonstração",
  "chat.prototypeNote": "Protótipo - As alterações ficam nesta sessão.",
  "chat.typing": "O Career Coach está a escrever",
  "chat.attach": "Anexar (não disponível neste protótipo)",
  "chat.micUnsupported": "A entrada de voz não é suportada neste navegador",
  "chat.micStart": "Dite a sua resposta",
  "chat.micListening": "A ouvir, fale agora",
  "question.employer":
    "Em que empresa ou organização trabalhou mais recentemente?",
  "question.jobTitle": "Qual era o seu cargo?",
  "question.startDate":
    "Quando começou nesse cargo? Basta o mês e o ano, por exemplo março de 2022.",
  "question.endDate":
    "Quando terminou esse cargo? Se for o seu cargo atual, diga apenas presente.",
  "question.responsibilities":
    "Quais eram as suas principais responsabilidades nesse cargo? Uma ou duas frases chegam, tratamos de as transformar em tópicos consigo.",
  "proposal.intro":
    "Aqui está a experiência que recolhi. Reveja com atenção, nada é adicionado ao perfil até confirmar.",
  "proposal.updated": "Atualizado. Aqui está a experiência revista.",
  "proposal.title": "Experiência proposta",
  "proposal.confirm": "Confirmar e adicionar ao perfil",
  "proposal.edit": "Editar um dado",
  "proposal.editPrompt": "Que dado quer alterar?",
  "proposal.startOver": "Recomeçar",
  "confirmed.message":
    "Confirmado. Esta experiência faz agora parte do seu perfil profissional. Pode revê-la em Perfil profissional e, quando quiser, criar o seu currículo em Currículos.",
  "confirmed.viewProfile": "Ver perfil profissional",
  "confirmed.viewResumes": "Ir para Currículos",
  "panel.title": "Perfil profissional",
  "panel.subtitle": "Experiência profissional atual",
  "panel.confirmedCount": "{confirmed} de 5 confirmados por si",
  "panel.notCollected": "Por recolher",
  "panel.pending": "Por confirmar",
  "panel.confirmed": "Confirmado",
  "fact.employer": "Empresa",
  "fact.jobTitle": "Cargo",
  "fact.startDate": "Data de início",
  "fact.endDate": "Data de fim",
  "fact.responsibilities": "Responsabilidades",
  "evidence.title": "Evidências recentes",
  "evidence.empty": "As evidências confirmadas da entrevista aparecerão aqui.",
  "evidence.added": "Adicionado a partir da entrevista",
  "control.title": "Está no controlo",
  "control.body":
    "Nada é adicionado ao perfil sem a sua revisão e confirmação.",
  "profile.eyebrow": "A sua área de trabalho",
  "profile.title": "Perfil profissional",
  "profile.subtitle":
    "As suas evidências confirmadas, organizadas por secção. Reveja, corrija ou remova o que quiser.",
  "profile.backToInterview": "Voltar à entrevista",
  "resumes.eyebrow": "A sua área de trabalho",
  "resumes.title": "Currículos",
  "resumes.subtitle":
    "O documento do seu currículo, gerado a partir das evidências do perfil.",
  "resumes.cardTitle": "O seu currículo começa com o seu perfil",
  "resumes.cardBody":
    "Adicione pelo menos uma experiência, ou uma entrada de educação, formação, línguas ou competências, e depois gere aqui o seu currículo a partir dos dados confirmados.",
  "resumes.viewProfile": "Ver perfil profissional",
  "question.employerNext":
    "Vamos adicionar outro cargo. Em que empresa ou organização foi?",
  "confirmed.addAnother": "Adicionar outra experiência",
  "profile.confirmedExperiencesOne": "{count} experiência confirmada",
  "profile.confirmedExperiencesMany": "{count} experiências confirmadas",
  "resumes.readyTitle": "O seu currículo está pronto a gerar",
  "resumes.includedCount": "Experiências confirmadas incluídas: {count}",
  "resumes.includedSections": "Entradas de secção incluídas: {count}",
  "resumes.generate": "Gerar currículo",
  "resumes.successTitle": "O seu currículo foi gerado",
  "resumes.successBody":
    "A transferência do PDF deve ter começado. Pode transferi-lo outra vez ou gerá-lo novamente depois de confirmar mais experiência.",
  "resumes.downloadAgain": "Transferir outra vez",
  "resumes.regenerate": "Gerar novamente",
  "resumes.prototypeNote":
    "Nota do protótipo: este PDF é gerado no seu navegador a partir do perfil confirmado. Nada é enviado para um servidor.",
  "resumes.pdfExperience": "Experiência Profissional",
  "resumes.pdfFooter": "Gerado com o protótipo Career Coach",
  "resumes.fileName": "Alex-Morgan-Curriculo.pdf",

  "date.invalidStart":
    "Não consegui ler essa data de início, por isso não a guardei. Basta o mês e o ano, por exemplo março de 2022 ou 03/2022. Quando começou?",
  "date.invalidEnd":
    "Não consegui ler essa data de fim, por isso não a guardei. Basta o mês e o ano, por exemplo junho de 2024, ou presente se for o seu cargo atual. Quando terminou?",
  "date.order":
    "Essa data não encaixa com a outra, por isso não a guardei. A data de fim não pode ser anterior à data de início. Pode verificar?",
  "date.choice":
    "Continuo sem conseguir ler \"{value}\" como data. Pode manter exatamente como escreveu, ou escrever outra vez, por exemplo março de 2022.",
  "date.useAsWritten": "Usar como está",
  "date.typeAgain": "Escrever outra vez",
  "work.tabsLabel": "Experiências",
  "work.previous": "Experiência anterior",
  "work.next": "Experiência seguinte",
  "work.showAll": "Mostrar todas",
  "work.showingAll": "A mostrar as {total} experiências",
  "work.position": "{label}, {position} de {total}",
  "work.untitled": "Experiência {position}",
  "work.unsavedTitle": "Guardar as alterações?",
  "work.unsavedBody": "Tem uma alteração por guardar em: {label}.",
  "work.discard": "Descartar alterações",
  "work.keepEditing": "Continuar a editar",
  "profile.sectionWork": "Experiência profissional",
  "profile.sectionWorkBody":
    "Dados confirmados das suas entrevistas. Esta é a sua base de evidências, o currículo é gerado a partir dela.",
  "profile.confirmedInInterview": "Confirmado na sua entrevista · {date}",
  "profile.editFact": "Editar",
  "profile.save": "Guardar",
  "profile.cancel": "Cancelar",
  "profile.dateError":
    "Não foi possível ler essa data. Use o mês e o ano, por exemplo março de 2022, ou presente para uma data de fim.",
  "profile.deleteExperience": "Apagar experiência",
  "profile.deleteTitle": "Apagar esta experiência?",
  "profile.deleteBody":
    "{label} e os seus dados confirmados serão removidos do perfil. Isto não pode ser anulado neste protótipo.",
  "profile.deleteConfirm": "Apagar",
  "profile.guidanceTitle": "O seu perfil até agora",
  "profile.guidanceNone":
    "Ainda não há experiência confirmada. Complete a entrevista e confirme o seu cargo mais recente para começar a sua base de evidências.",
  "profile.guidanceSome":
    "A sua base de evidências está a crescer. Adicione cargos anteriores para reforçar o currículo, cada um é confirmado por si antes de contar.",
  "profile.goToInterview": "Ir para a entrevista",
  "activity.title": "Atividade recente",
  "activity.empty": "Confirmações, edições e transferências aparecerão aqui.",
  "activity.confirmed": "Experiência confirmada: {label}",
  "activity.edited": "{fact} atualizado: {label}",
  "activity.deleted": "Experiência apagada: {label}",
  "activity.generated": "PDF do currículo transferido",
  "resumes.downloadPdf": "Transferir PDF",
  "resumes.stale":
    "O seu perfil mudou depois da última transferência, por isso esse ficheiro pode estar desatualizado. Transfira outra vez para obter a versão atual.",
  "resumes.previewNote":
    "Pré-visualização ao vivo a partir do perfil confirmado. Edite o perfil e este documento atualiza.",
  "coaching.scope":
    "Disse \"{value}\". Para tornar o seu talento visível, conte-me mais: o que fez, construiu, descobriu ou entregou exatamente?",
  "coaching.tools":
    "Que ferramentas ou métodos usou, e houve algum resultado mensurável, dimensão de equipa ou escala que possa partilhar? Um valor aproximado chega, e saltar também está bem.",
  "coaching.skip": "Saltar",
  "panel.coaching": "A aprofundar",
  "proposal.youSaid": "O que disse",
  "proposal.proposedBullets": "Tópicos propostos",
  "proposal.coachingNote":
    "Usei apenas as suas palavras. Confirma a redação final antes de qualquer gravação.",
  "resumes.summaryHeading": "Resumo profissional",
  "resumes.editSummary": "Editar resumo",
  "resumes.regenerateSummary": "Regerar resumo",
  "resumes.summaryNote":
    "Composto apenas a partir dos seus dados confirmados. Edite-o, ou gere-o outra vez depois de confirmar mais experiência.",

  "depth.label": "Profundidade",
  "depth.quick": "Quick Build",
  "depth.guided": "Guided Build",
  "depth.quickHint": "Cole o que já tem e veja um rascunho primeiro.",
  "depth.guidedHint": "Responda às perguntas com o coach.",
  "quick.title": "Comece com o que já tem",
  "quick.body":
    "Cole o texto do seu currículo atual e transformamos-lo num rascunho para rever. Sem interrogatório: primeiro compreendemos, e só perguntamos onde houver uma lacuna importante.",
  "quick.placeholder": "Cole aqui o texto do seu currículo...",
  "quick.sample": "Usar um currículo de exemplo",
  "quick.build": "Criar o meu rascunho",
  "quick.found": "{count} experiência(s) encontrada(s). Reveja e confirme uma vez.",
  "quick.confirm": "Confirmar e ver o meu rascunho",
  "quick.editText": "Editar texto",
  "quick.fallbackTitle": "Não conseguimos ler cargos desse texto",
  "quick.fallbackBody":
    "Sem problema. Diga-nos o cargo e a empresa, e guardamos o seu texto como responsabilidades. As datas podem vir depois.",
  "quick.addMore":
    "Já tem um rascunho. Cole mais experiência para a adicionar, ou fortaleça o que já existe na página de Currículos.",
  "gap.heading": "Fortaleça o seu rascunho",
  "gap.none":
    "Nenhuma lacuna importante encontrada. O seu rascunho está em boa forma, transfira-o quando estiver pronto.",
  "gap.thinTitle": "Estes tópicos podem dizer mais",
  "gap.thinBody":
    "{label}: um tópico curto desvaloriza o seu trabalho. Duas perguntas podem tornar o seu talento visível.",
  "gap.datesTitle": "Datas em falta ou pouco claras",
  "gap.datesBody":
    "{label}: os recrutadores olham primeiro para as datas. Adicione o mês e o ano deste cargo.",
  "gap.missingTitleTitle": "Cargo em falta",
  "gap.missingTitleBody":
    "{label}: o cargo é como os recrutadores o situam. Adicione-o numa resposta.",
  "gap.missingEmployerTitle": "Empresa em falta",
  "gap.missingEmployerBody":
    "{label}: indique a empresa ou organização deste cargo numa resposta.",
  "gap.effortOne": "1 pergunta",
  "gap.effortTwo": "2 perguntas",
  "gap.accept": "Começar",
  "gap.dismiss": "Dispensar",
  "gap.markerDates": "Adicione as datas deste cargo",
  "gap.markerThin": "Isto pode dizer mais",
  "gap.markerTitle": "Adicione o cargo",
  "gap.markerEmployer": "Adicione a empresa",
  "guided.title": "Guided Build",
  "guided.continue": "Continuar",
  "guided.close": "Fechar",
  "guided.datesStart":
    "Quando começou neste cargo? Basta o mês e o ano, por exemplo março de 2022.",
  "guided.datesEnd":
    "Quando terminou? Diga presente se for o seu cargo atual.",
  "guided.titleQuestion": "Qual era o seu cargo nesta função?",
  "guided.employerQuestion":
    "Em que empresa ou organização foi esta função?",
  "metrics.title": "Métricas do protótipo",
  "metrics.note":
    "Demonstração à escala da sessão das métricas de produto: percentagem que gera o primeiro rascunho, tempo até à primeira versão e abandono durante o processo.",
  "metrics.draftReached": "Primeiro rascunho alcançado",
  "metrics.yes": "Sim",
  "metrics.no": "Ainda não",
  "metrics.timeToDraft": "Tempo até ao primeiro rascunho",
  "metrics.offers": "Ofertas Guided aceites / mostradas",
  "metrics.dismissed": "Ofertas dispensadas",
  "metrics.questions": "Perguntas respondidas",
  "metrics.downloads": "Transferências de PDF",
  "preview.pending": "Por confirmar",
  "preview.draftEmpty":
    "O seu rascunho aparece aqui enquanto constrói, antes de qualquer versão final.",
  "preview.liveNote":
    "Rascunho ao vivo. Os blocos a tracejado ainda estão a ser recolhidos e solidificam quando confirmar.",
  "preview.expand": "Expandir pré-visualização",
  "preview.close": "Fechar pré-visualização",
  "preview.zoomIn": "Aumentar zoom",
  "preview.zoomOut": "Diminuir zoom",
  "interviews.tabChat": "Conversa",
  "interviews.tabPreview": "Pré-visualização",
  "profile.importedFromResume": "Importado do seu currículo · {date}",
  "activity.imported": "Experiência importada: {label}",

  "user.unnamed": "O seu nome",
  "preview.yourName": "O seu nome",
  "section.education": "Educação",
  "section.training": "Formação Profissional",
  "section.languages": "Línguas",
  "section.skills": "Competências",
  "profile.sectionEducationBody":
    "Evidências de educação confirmadas no seu perfil, mostradas no currículo.",
  "profile.sectionTrainingBody":
    "Evidências de formação e certificação confirmadas, mostradas no currículo.",
  "profile.sectionLanguagesBody":
    "Línguas que confirmou, mostradas no currículo.",
  "profile.sectionSkillsBody":
    "Competências confirmadas, mostradas no currículo como lista simples.",
  "profile.candidateName": "O seu nome",
  "profile.candidateNameBody":
    "Mostrado no topo do seu currículo. Importado do seu texto quando o conseguimos ler; corrija-o aqui quando quiser.",
  "profile.sectionEditHint": "Uma entrada por linha.",
  "quick.reviewTitle": "Reveja o que compreendemos",
  "quick.reviewBody":
    "Corrija o que for preciso antes de confirmar. Os avisos marcam campos de que temos menos certeza; nunca o bloqueiam.",
  "quick.name": "O seu nome",
  "quick.tagline": "Linha de função ou foco",
  "quick.sectionEducation": "Educação",
  "quick.sectionTraining": "Formação profissional",
  "quick.sectionLanguages": "Línguas",
  "quick.sectionSkills": "Competências",
  "quick.sectionHint": "Uma entrada por linha.",
  "quick.warnMissingName":
    "Não conseguimos ler o seu nome no texto. Adicione-o para o currículo levar o seu nome, não um nome fictício.",
  "quick.warnLongTitle":
    "Este cargo parece longo, como uma frase. Encurtámos onde foi possível; verifique se lê como um cargo.",
  "quick.warnFragmentEmployer":
    "Esta empresa parece um fragmento de frase, não uma organização. Corrija-a, ou apague-a e adicione depois.",
  "quick.warnMissingEmployer":
    "Não foi encontrada empresa para esta função. Adicione-a antes de confirmar.",
  "quick.warnMissingDates":
    "Sem datas legíveis para esta função. Escreva um mês e ano para o início e o fim antes de confirmar.",
  "quick.langBannerPt":
    "Isto parece português. Mudar a interface para PT?",
  "quick.langBannerEn":
    "Isto parece inglês. Mudar a interface para EN?",
  "quick.langSwitch": "Mudar",
  "quick.langDismiss": "Manter",
  "gap.checkTitleTitle": "O cargo pode ser uma frase",
  "gap.checkTitleBody":
    "{label}: este cargo lê-se como uma frase, não como um cargo. Uma resposta pode corrigir como os recrutadores o situam.",
  "gap.checkEmployerTitle": "A empresa pode ser um fragmento",
  "gap.checkEmployerBody":
    "{label}: esta empresa parece um fragmento de frase. Uma resposta pode indicar a organização real.",
  "guided.checkTitleQuestion":
    "Qual era o seu cargo nesta função, em poucas palavras?",
  "guided.checkEmployerQuestion":
    "Em que empresa ou organização foi esta função?",
  "mode.label": "Modo",
  "mode.demo": "Demo",
  "mode.real": "API real",
  "mode.demoBadge": "Modo Demo: dados simulados, nada é guardado",
  "mode.realBadge": "API real: {email}",
  "mode.logout": "Terminar sessão",
  "auth.title": "Inicie sessão na API real",
  "auth.subtitle":
    "O modo real fala com a API de produção da Resume Feedback Platform. Os dados que confirmar são guardados no perfil profissional real.",
  "auth.email": "Email",
  "auth.password": "Palavra-passe",
  "auth.login": "Iniciar sessão",
  "auth.register": "Criar conta",
  "auth.toggleRegister": "Ainda não tem conta? Crie uma",
  "auth.toggleLogin": "Já tem conta? Inicie sessão",
  "auth.signingIn": "A iniciar sessão...",
  "auth.googleNote":
    "Aqui só email. O início de sessão com Google não funciona em localhost.",
  "auth.testAccountNote":
    "Use uma conta de teste nova, nunca a sua conta pessoal.",
  "auth.errorInvalid":
    "Esse email e palavra-passe não correspondem a uma conta. Verifique e tente novamente.",
  "auth.errorNetwork":
    "Não foi possível chegar à API. Verifique a ligação e tente novamente.",
  "auth.errorGeneric": "O início de sessão falhou. {message}",
  "auth.sessionExpired":
    "A sua sessão expirou. Inicie sessão novamente para continuar.",
  "real.goGuided": "Começar a entrevista Guided",
  "real.loading": "A carregar o seu perfil real...",
  "real.errorTitle": "Algo correu mal",
  "real.dismiss": "Dispensar",
  "real.voiceFallback":
    "Serviço de voz indisponível, a usar a voz do navegador.",
  "real.transcribing": "A transcrever...",
  "real.recording": "A gravar, toque no microfone para parar",
  "chat.realVoice": "Voz real",
  "proposal.reject": "Rejeitar",
  "generation.title": "Gerar em My Resumes",
  "generation.body":
    "O backend gera o PDF real a partir do seu perfil confirmado e coloca-o em My Resumes, onde o feedback começa automaticamente.",
  "generation.start": "Gerar currículo (API real)",
  "generation.pending": "Geração em fila...",
  "generation.processing": "A gerar o seu currículo...",
  "generation.done": "O seu currículo está pronto em My Resumes.",
  "generation.open": "Abrir My Resumes",
  "generation.failed": "A geração falhou. {detail}",
  "generation.localNote":
    "A folha é uma pré-visualização local. O PDF real é gerado pelo backend para My Resumes.",
  "error.network":
    "Não foi possível chegar à API. Verifique a ligação e tente novamente.",
  "error.unauthorized":
    "A sua sessão expirou. Inicie sessão novamente para continuar.",
  "error.generic": "{message}",
  "quick.warnMissingTitle":
    "Não foi encontrado cargo para esta função. Adicione-o antes de confirmar.",
  "quick.warnMissingResponsibilities":
    "Não foram encontradas responsabilidades para esta função. Adicione uma ou duas frases antes de confirmar.",
  "quick.removeExperience": "Remover esta experiência",
  "quick.realNote":
    "No modo real, isto importa a sua experiência profissional e as secções de educação, formação, línguas e competências. Reveja tudo antes de guardar.",
  "quick.importing": "A ler o seu texto...",
  "quick.confirming": "A guardar no seu perfil...",
  "quick.waitingImport": "Ainda a processar essa importação, um momento...",
  "quick.tooLong":
    "Esse texto tem mais de 30000 caracteres. Encurte-o e tente novamente.",
  "quick.emptyTitle": "Não foi encontrada experiência profissional nesse texto",
  "quick.emptyBody":
    "Não encontrámos nenhuma função para rever, por isso nada foi adicionado. Tente colar o texto do seu currículo, ou construa o perfil com a entrevista Guided.",
  "quick.doneTitle": "Guardado no seu perfil",
  "quick.doneBody":
    "{count} item(ns) guardado(s). Já fazem parte do seu perfil profissional e do seu rascunho.",
  "quick.doneSkipped":
    "{count} duplicada(s) já estavam no seu perfil e foram ignoradas.",
  "quick.doneAlready":
    "Esta importação já tinha sido confirmada, por isso o seu perfil já a inclui.",
  "quick.seeDraft": "Ver o meu rascunho",
  "quick.pasteMore": "Colar mais experiência",
  "quick.errorAgent":
    "O serviço de importação não conseguiu ler esse texto agora. Tente novamente daqui a pouco.",
  "quick.errorInvalid":
    "Não foi possível importar esse texto. Verifique-o e tente novamente.",
  "quick.errorNotFound":
    "Essa importação não foi encontrada. Cole o texto novamente para recomeçar.",
  "quick.errorInProgress":
    "Essa importação ainda está a ser processada. Aguarde um momento e tente novamente.",
  "quick.errorFixFields":
    "Alguns campos precisam de correção antes de guardar. Estão assinalados abaixo.",
  "profile.localOnlyNote":
    "No modo real, uma alteração ao nome aqui fica apenas nesta sessão. Ainda não é guardada na sua conta. As secções abaixo são guardadas no seu perfil.",
  "quick.foundSectionsOnly":
    "Não foi encontrada experiência profissional, mas estas secções foram. Reveja e confirme uma vez.",
  "quick.addRole": "O meu texto inclui um emprego",
  "activity.entryAdded": "Entrada adicionada: {label}",
  "activity.entryEdited": "Entrada atualizada: {label}",
  "activity.entryDeleted": "Entrada apagada: {label}",
  "profile.addEntry": "Adicionar entrada",
  "profile.deleteEntry": "Apagar entrada",
  "profile.deleteEntryTitle": "Apagar esta entrada?",
  "profile.deleteEntryBody":
    "\"{label}\" será removida do seu perfil. Esta ação não pode ser anulada.",
  "demo.tag": "Só na demonstração",
  "demo.tagHint":
    "Função de exemplo: não é guardada e não existe no modo Real.",
  "demo.reset": "Repor demonstração",
  "demo.resetTitle": "Repor a demonstração?",
  "demo.resetBody":
    "Tudo o que adicionou nesta sessão de demonstração será apagado. Não é possível desfazer.",
  "nav.confirmedCount": "{count} confirmados",
  "chat.voiceReview":
    "O que disser aparece aqui para rever. Nunca é enviado automaticamente.",
  "chat.sampleAnswer": "Inserir resposta de exemplo",
  "quick.sampleFirstJob": "Usar um exemplo de primeiro emprego",
  "quick.clear": "Limpar texto",
  "quick.undoClear": "Desfazer limpeza",
  "quick.toReview": "{count} por rever",
  "quick.confirmPart": "Confirmar só isto",
  "quick.partNote": "Também pode confirmar um resultado de cada vez.",
  "profile.filterLabel": "Mostrar uma secção",
  "profile.filterAll": "Todas",
  "profile.sectionEmpty": "Ainda não há nada aqui.",
  "header.role": "Função pretendida",
  "header.email": "Email de contacto",
  "header.location": "Localização",
  "header.note": "Aparecem no currículo de demonstração. Não são guardados.",
  "header.save": "Aplicar ao currículo de demonstração",
  "topic.label": "Tema da entrevista",
  "topic.choose": "Escolha o tema da conversa.",
  "topic.askEducation":
    "Que curso ou grau de ensino quer acrescentar? Indique a escola e os anos, se se lembrar.",
  "topic.askTraining":
    "Que curso, formação ou certificado quer acrescentar? Indique quem o deu e o ano.",
  "topic.askLanguages": "Que línguas fala, e qual é o seu nível em cada uma?",
  "topic.askSkills":
    "Que competências quer acrescentar? Por exemplo, ferramentas que usa ou coisas que sabe fazer.",
  "topic.reviewTitle": "Reveja antes de adicionar",
  "topic.fieldTitle": "Título",
  "topic.fieldInstitution": "Instituição",
  "topic.fieldDates": "Datas",
  "topic.discard": "Descartar",
  "topic.saved":
    "Adicionado ao seu perfil de demonstração. Pode adicionar outro ou escolher outro tema.",
  "preview.confirmedCount": "Rascunho ao vivo: {count} confirmados",
  "preview.editProfile": "Editar perfil",
  "preview.openResume": "Abrir currículo",
  "resumes.leftOut": "Ficam de fora por estarem vazias: {sections}.",
  "resumes.workOptional":
    "Pode criar um currículo sem experiência profissional.",
  "options.title": "Estilo do currículo",
  "options.note": "Estas opções alteram apenas o currículo de demonstração.",
  "options.font": "Tipo de letra",
  "options.sans": "Moderno",
  "options.serif": "Clássico",
  "options.summary": "Incluir o resumo",
  "options.text": "Transferir como texto",
};
