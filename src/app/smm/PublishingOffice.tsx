"use client";

type Item = { title:string; description:string };
type PromptItem = { title:string; prompt:string };
type PlanItem = { title:string; description:string; status:string };
type DailyBoard = { ideas:Item[]; prompts:PromptItem[]; improvements:Item[]; plan:PlanItem[] };

function Agent({ className = "", label }: { className?: string; label?: string }) {
  return <div className={"smm-agent " + className} aria-label={label || "AI employee"}>
    <div className="smm-agent-head"><i /></div><div className="smm-agent-body"><i /></div><div className="smm-agent-legs"><i /><i /></div>
  </div>;
}

export default function PublishingOffice({ language = "en", dailyContent, updatedAt, loading, error, onRefresh }: {
  language:"en"|"ru"; dailyContent:DailyBoard|null; updatedAt:string|null; loading:boolean; error:string|null; onRefresh:()=>void;
}) {
  const ru=language==="ru";
  const fallback:DailyBoard = ru ? {
    ideas:[
      {title:"АНОНС ТУРНИРА",description:"Подготовь короткий кинематографичный тизер ближайшего подтверждённого турнира и укажи только проверенные дату и условия регистрации."},
      {title:"ИГРОК НЕДЕЛИ",description:"Покажи участника или команду сообщества: короткое знакомство, игровой момент и ссылка на платформу."},
      {title:"ЗА КУЛИСАМИ ARENA",description:"Покажи подготовку площадки, оборудования и команды организаторов без постановочных обещаний."},
      {title:"ПЛАТФОРМА ДЛЯ РАЗНЫХ ИГР",description:"Объясни, как VENTSPILS ARENA объединяет турниры по разным играм и форматам."}
    ],
    prompts:[
      {title:"СОЦИАЛЬНАЯ ПУБЛИКАЦИЯ",prompt:"Create a premium, concise Latvian social media post for VENTSPILS ARENA. Focus on the multi-game tournament platform, make verified information clear, add a strong opening and one direct call to action. No hashtags, no emojis, no invented facts."},
      {title:"КОНЦЕПЦИЯ REELS",prompt:"Develop a 10–15 second premium motion-design concept for VENTSPILS ARENA, a multi-game tournament platform. Use a minimal cinematic direction, strong pacing and a clear registration call to action. Keep the graphite and red identity."},
      {title:"АУДИТ КОНТЕНТА",prompt:"Audit this VENTSPILS ARENA post. Identify unclear or weak parts, then improve the hook, structure, visual direction and CTA. Verify all dates, prices, game formats and links; never invent missing facts."}
    ],
    improvements:[
      {title:"ПЕРВЫЕ 2 СЕКУНДЫ",description:"Сразу покажи суть события или сильный игровой момент — не начинай ролик с длинного логотипа."},
      {title:"ОДНА ЦЕЛЬ НА ПОСТ",description:"Разделяй анонс, правила, регистрацию и результаты на отдельные публикации."},
      {title:"ЕДИНЫЙ ВИЗУАЛ",description:"Сохраняй графитовую основу, красный акцент, аккуратную типографику и стабильные отступы."},
      {title:"ПРОВЕРКА ФАКТОВ",description:"Перед выпуском проверь дату, формат игры, цену, ссылку и латышский текст."}
    ],
    plan:[
      {title:"ВЫБРАТЬ ТЕМУ",description:"Определи цель публикации и целевую аудиторию.",status:"ПЛАН"},
      {title:"ПОДГОТОВИТЬ МАТЕРИАЛ",description:"Собери текст, визуал и короткую версию для Stories.",status:"В РАБОТЕ"},
      {title:"ПРОВЕРИТЬ",description:"Проверь факты, язык, ссылки и фирменный стиль.",status:"ОБЯЗАТЕЛЬНО"},
      {title:"УТВЕРДИТЬ ВЫПУСК",description:"Получить финальное подтверждение перед публикацией.",status:"ОЖИДАЕТ"}
    ]
  } : {
    ideas:[
      {title:"TOURNAMENT ANNOUNCEMENT",description:"Create a short cinematic teaser for the next confirmed tournament. Include only verified dates and registration details."},
      {title:"PLAYER SPOTLIGHT",description:"Feature a community player or team with a short introduction, a strong gameplay moment and a platform link."},
      {title:"BEHIND THE ARENA",description:"Show venue preparation, equipment and the people organizing events without staged claims."},
      {title:"MULTI-GAME PLATFORM",description:"Explain how VENTSPILS ARENA brings tournaments across different games and formats together."}
    ],
    prompts:[
      {title:"SOCIAL MEDIA POST",prompt:"Create a premium, concise Latvian social media post for VENTSPILS ARENA. Focus on the multi-game tournament platform, make verified information clear, add a strong opening and one direct call to action. No hashtags, no emojis, no invented facts."},
      {title:"REELS CONCEPT",prompt:"Develop a 10–15 second premium motion-design concept for VENTSPILS ARENA, a multi-game tournament platform. Use a minimal cinematic direction, strong pacing and a clear registration call to action. Keep the graphite and red identity."},
      {title:"CONTENT AUDIT",prompt:"Audit this VENTSPILS ARENA post. Identify unclear or weak parts, then improve the hook, structure, visual direction and CTA. Verify all dates, prices, game formats and links; never invent missing facts."}
    ],
    improvements:[
      {title:"FIRST 2 SECONDS",description:"Show the event or a strong gameplay moment immediately. Avoid a long logo intro."},
      {title:"ONE OBJECTIVE PER POST",description:"Separate announcements, rules, registration and results into focused publications."},
      {title:"CONSISTENT VISUALS",description:"Keep the graphite base, red accent, clean typography and consistent spacing."},
      {title:"FACT CHECK",description:"Verify the date, game format, price, registration link and Latvian copy before release."}
    ],
    plan:[
      {title:"SELECT THE TOPIC",description:"Define the objective and intended audience.",status:"PLANNING"},
      {title:"PREPARE THE ASSETS",description:"Prepare copy, visuals and a short Stories version.",status:"IN PROGRESS"},
      {title:"QUALITY REVIEW",description:"Check facts, language, links and brand consistency.",status:"REQUIRED"},
      {title:"APPROVE RELEASE",description:"Get final approval before publishing.",status:"WAITING"}
    ]
  };
  const board=dailyContent||fallback;
  const text=(en:string,ruText:string)=>ru?ruText:en;
  const dateLabel=updatedAt?new Date(updatedAt).toLocaleString(ru?"ru-RU":"en-GB",{dateStyle:"medium",timeStyle:"short"}):text("Not generated yet","Ещё не обновлялось");
  const copyPrompt=async(value:string)=>{try{await navigator.clipboard.writeText(value)}catch{}};
  return <section className="smm-publish-office">
    <div className="smm-section-head smm-publish-heading">
      <div><span className="smm-eyebrow">{text("MODULE","МОДУЛЬ")} / 02</span><h2>{text("PUBLISHING HQ","ШТАБ ПУБЛИКАЦИЙ")}</h2><p>{text("THE SOCIAL MEDIA OPERATIONS FLOOR","ОТДЕЛ УПРАВЛЕНИЯ СОЦСЕТЯМИ")}</p></div>
      <span className="smm-office-live"><i /> {text("OFFICE SIMULATION","СИМУЛЯЦИЯ ОФИСА")}</span>
    </div>

    <div className="smm-building" aria-label={text("Three-floor VENTSPILS ARENA AI office","Трёхэтажный AI-офис VENTSPILS ARENA")}>
      <div className="smm-building-upper"><span>VENTSPILS ARENA / DIGITAL CAMPUS</span><b>{text("BUILDING CONTINUES ABOVE","ЗДАНИЕ ПРОДОЛЖАЕТСЯ ВВЕРХ")}</b></div>
      <div className="smm-floor smm-floor-glass"><div className="smm-glass-reflection" /><span className="smm-floor-number">03</span><span className="smm-floor-caption">{text("STRATEGY LEVEL","СТРАТЕГИЧЕСКИЙ ОТДЕЛ")}</span></div>
      <div className="smm-floor smm-floor-main">
        <div className="smm-floor-header"><span>02 / {text("PUBLISHING DEPARTMENT","ОТДЕЛ ПУБЛИКАЦИЙ")}</span><span>{text("05 AI EMPLOYEES · ACTIVE FLOOR","5 AI-СОТРУДНИКОВ · АКТИВНЫЙ ЭТАЖ")}</span></div>
        <div className="smm-office-interior">
          <div className="smm-office-window"><span>VENTSPILS</span><b>ARENA</b><i /></div>
          <div className="smm-boss-door" aria-label={text("Director office door","Дверь кабинета директора")}><span>{text("DIRECTOR","ДИРЕКТОР")}</span><i /></div>
          <div className="smm-boss-route" aria-hidden="true"><Agent className="smm-boss-agent" label="Office director on his two-minute routine" /><span className="smm-boss-shout">{text("EVERYONE, WORK!","ВСЕ РАБОТАЕМ!")}</span><span className="smm-boss-toilet">WC</span></div>
          <div className="smm-office-room smm-room-left"><div className="smm-wall-shelf"><i /><i /><i /></div><div className="smm-desk"><div className="smm-monitor"><i /></div><div className="smm-keyboard" /></div><Agent className="smm-agent-main" label="Publishing agent working at the main desk" /><span className="smm-agent-tag">{text("PUBLISHING","ПУБЛИКАЦИИ")}</span></div>
          <div className="smm-office-room smm-room-centre"><div className="smm-plant"><i /><i /><i /></div><div className="smm-agent smm-agent-walker"><div className="smm-agent-head"><i /></div><div className="smm-agent-body"><i /></div><div className="smm-agent-legs"><i /><i /></div></div><div className="smm-agent smm-agent-coffee"><div className="smm-agent-head"><i /></div><div className="smm-agent-body"><i /></div><div className="smm-agent-legs"><i /><i /></div><span className="smm-cup" /></div><span className="smm-agent-tag">{text("CONTENT TEAM","КОНТЕНТ-ОТДЕЛ")}</span></div>
          <div className="smm-office-room smm-room-right"><div className="smm-desk"><div className="smm-monitor"><i /></div><div className="smm-keyboard" /></div><Agent className="smm-agent-analyst" label="Analytics agent reviewing performance" /><div className="smm-sofa"><i /></div><Agent className="smm-agent-break" label="Scheduler agent taking a short break" /><span className="smm-agent-tag">{text("MEDIA / ANALYTICS","МЕДИА / АНАЛИТИКА")}</span></div>
        </div>
        <div className="smm-floor-footer"><span>{text("CONTENT","КОНТЕНТ")}</span><span>{text("MEDIA","МЕДИА")}</span><span>{text("SCHEDULING","ПЛАНИРОВАНИЕ")}</span><span>{text("QUALITY CONTROL","КОНТРОЛЬ КАЧЕСТВА")}</span></div>
      </div>
      <div className="smm-floor smm-floor-glass smm-floor-bottom"><div className="smm-glass-reflection" /><span className="smm-floor-number">01</span><span className="smm-floor-caption">{text("COMMUNITY & SUPPORT","СООБЩЕСТВО И ПОДДЕРЖКА")}</span></div>
      <div className="smm-building-base"><span>VENTSPILS ARENA / DIGITAL CAMPUS</span><span>LATVIA · 2026</span></div>
    </div>

    <div className="smm-workspace">
      <div className="smm-workspace-title">
        <div><span className="smm-eyebrow">WORKSPACE / 02.1</span><h3>{text("CONTENT CONTROL ROOM","ЦЕНТР УПРАВЛЕНИЯ КОНТЕНТОМ")}</h3><p>{text("IDEAS · PROMPTS · IMPROVEMENTS · PUBLISHING PLAN","ИДЕИ · ПРОМПТЫ · УЛУЧШЕНИЯ · ПЛАН ПУБЛИКАЦИЙ")}</p><small className="smm-daily-updated">{text("LAST AI UPDATE:","ПОСЛЕДНЕЕ AI-ОБНОВЛЕНИЕ:")} {dateLabel}</small></div>
        <div className="smm-workspace-actions"><span className="smm-workspace-status"><i /> {dailyContent?text("AI BOARD LIVE","AI-ПЛАН АКТУАЛЕН"):text("STARTER BOARD","БАЗОВЫЙ ПЛАН")}</span><button type="button" onClick={onRefresh} disabled={loading}>{loading?text("UPDATING…","ОБНОВЛЕНИЕ…"):text("UPDATE NOW ↻","ОБНОВИТЬ ↻")}</button></div>
      </div>
      {error&&<p className="smm-daily-error">{error}</p>}
      <div className="smm-workspace-grid">
        <article className="smm-work-card smm-ideas-card"><div className="smm-work-card-head"><span>01 / IDEA LAB</span><b>{text("IDEAS","ИДЕИ")}</b></div><h4>{text("WHAT SHOULD WE CREATE?","ЧТО СОЗДАЁМ ДАЛЬШЕ?")}</h4><ul>{board.ideas.map((item,i)=><li key={i}><b>{item.title}</b><span>{item.description}</span></li>)}</ul></article>
        <article className="smm-work-card smm-prompts-card"><div className="smm-work-card-head"><span>02 / PROMPT LIBRARY</span><b>AI INPUTS</b></div><h4>{text("READY-TO-USE PROMPTS","ГОТОВЫЕ ПРОМПТЫ")}</h4>{board.prompts.map((item,i)=><div className="smm-prompt-item" key={i}><b>{String(i+1).padStart(2,"0")} — {item.title}</b><p>{item.prompt}</p><button type="button" onClick={()=>copyPrompt(item.prompt)}>{text("COPY PROMPT ↗","КОПИРОВАТЬ ПРОМПТ ↗")}</button></div>)}</article>
        <article className="smm-work-card smm-improve-card"><div className="smm-work-card-head"><span>03 / QUALITY CONTROL</span><b>{text("IMPROVEMENTS","УЛУЧШЕНИЯ")}</b></div><h4>{text("WHAT NEEDS TO BE BETTER?","ЧТО НУЖНО УЛУЧШИТЬ?")}</h4><ul>{board.improvements.map((item,i)=><li key={i}><b>{item.title}</b><span>{item.description}</span></li>)}</ul></article>
        <article className="smm-work-card smm-publish-plan-card"><div className="smm-work-card-head"><span>04 / RELEASE DESK</span><b>{text("PUBLISHING PLAN","ПЛАН ПУБЛИКАЦИЙ")}</b></div><h4>{text("BEFORE CONTENT GOES LIVE","ПЕРЕД ВЫХОДОМ КОНТЕНТА")}</h4><div className="smm-release-steps">{board.plan.map((item,i)=><div key={i}><i>{String(i+1).padStart(2,"0")}</i><span><b>{item.title}</b><small>{item.description}</small></span><em>{item.status}</em></div>)}</div><p className="smm-work-card-foot">{text("Planning and AI recommendations only. Instagram publishing is not connected yet.","Это планирование и AI-рекомендации. Прямая публикация в Instagram пока не подключена.")}</p></article>
      </div>
    </div>

    <div className="smm-agent-console"><div className="smm-agent-console-head"><div><span className="smm-eyebrow">AI WORKFORCE</span><h3>{text("OFFICE ACTIVITY","АКТИВНОСТЬ ОФИСА")}</h3></div><span className="smm-office-live"><i /> {text("ANIMATED PREVIEW","АНИМИРОВАННЫЙ ПРЕДПРОСМОТР")}</span></div><div className="smm-agent-list">
      {[
        [text("Publishing Agent","Агент публикаций"),"P",text("PUBLISHING DESK","ОТДЕЛ ПУБЛИКАЦИЙ"),text("AT WORK","РАБОТАЕТ")],
        [text("Content Agent","Контент-агент"),"C",text("CONTENT TEAM","КОНТЕНТ-ОТДЕЛ"),text("ON THE MOVE","В ДВИЖЕНИИ")],
        [text("Media Agent","Медиа-агент"),"M",text("MEDIA STUDIO","МЕДИАСТУДИЯ"),text("EDITING","МОНТАЖ")],
        [text("Scheduler Agent","Агент планирования"),"S",text("SCHEDULING","ПЛАНИРОВАНИЕ"),text("PLANNING","ПЛАНИРУЕТ")],
        [text("Analytics Agent","Агент аналитики"),"A",text("QUALITY CONTROL","КОНТРОЛЬ КАЧЕСТВА"),text("REVIEWING","ПРОВЕРЯЕТ")]
      ].map(([name,letter,area,status])=><article key={letter}><span className="smm-agent-avatar">{letter}</span><div><b>{name}</b><small>{area}</small></div><em>{status}</em></article>)}
    </div><p className="smm-office-note">{text("The office animation is a visual simulation. The editorial board is generated daily by AI; live employee task states and direct Instagram publishing are not connected.","Анимация офиса — визуальная симуляция. Контент-план генерируется AI ежедневно; реальные статусы задач сотрудников и прямая публикация в Instagram пока не подключены.")}</p></div>
  </section>;
}
