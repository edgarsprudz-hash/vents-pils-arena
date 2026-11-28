"use client";

const employees = [
  ["Publishing Agent", "P", "PUBLISHING DESK", "AT WORK"],
  ["Content Agent", "C", "CONTENT TEAM", "ON THE MOVE"],
  ["Media Agent", "M", "MEDIA STUDIO", "EDITING"],
  ["Scheduler Agent", "S", "SCHEDULING", "PLANNING"],
  ["Analytics Agent", "A", "QUALITY CONTROL", "REVIEWING"],
];

function Agent({ className = "", label }: { className?: string; label?: string }) {
  return <div className={`smm-agent ${className}`} aria-label={label || "AI employee"}>
    <div className="smm-agent-head"><i /></div>
    <div className="smm-agent-body"><i /></div>
    <div className="smm-agent-legs"><i /><i /></div>
  </div>;
}

export default function PublishingOffice({ language = "en" }: { language: "en" | "ru" }) {
  const ru = language === "ru";
  const tr = (en: string, ruText: string) => ru ? ruText : en;
  return <section className="smm-publish-office">
    <div className="smm-section-head smm-publish-heading">
      <div><span className="smm-eyebrow">MODULE / 02</span><h2>{ru ? "ШТАБ ПУБЛИКАЦИЙ" : "PUBLISHING HQ"}</h2><p>{ru ? "ОТДЕЛ УПРАВЛЕНИЯ СОЦСЕТЯМИ" : "THE SOCIAL MEDIA OPERATIONS FLOOR"}</p></div>
      <span className="smm-office-live"><i /> OFFICE SIMULATION</span>
    </div>

    <div className="smm-building" aria-label="Three-floor VENTSPILS ARENA AI office">
      <div className="smm-building-upper"><span>VENTSPILS ARENA / DIGITAL CAMPUS</span><b>BUILDING CONTINUES ABOVE</b></div>

      <div className="smm-floor smm-floor-glass">
        <div className="smm-glass-reflection" />
        <span className="smm-floor-number">03</span><span className="smm-floor-caption">STRATEGY LEVEL</span>
      </div>

      <div className="smm-floor smm-floor-main">
        <div className="smm-floor-header"><span>02 / PUBLISHING DEPARTMENT</span><span>05 AI EMPLOYEES · ACTIVE FLOOR</span></div>
        <div className="smm-office-interior">
          <div className="smm-office-window"><span>VENTSPILS</span><b>ARENA</b><i /></div>
          <div className="smm-boss-door" aria-label="Boss office door"><span>DIRECTOR</span><i /></div>
          <div className="smm-boss-route" aria-hidden="true">
            <Agent className="smm-boss-agent" label="Office director on his two-minute routine" />
            <span className="smm-boss-shout">ВСЕ РАБОТАЕМ!</span>
            <span className="smm-boss-toilet">WC</span>
          </div>

          <div className="smm-office-room smm-room-left">
            <div className="smm-wall-shelf"><i /><i /><i /></div>
            <div className="smm-desk"><div className="smm-monitor"><i /></div><div className="smm-keyboard" /></div>
            <Agent className="smm-agent-main" label="Publishing agent working at the main desk" />
            <span className="smm-agent-tag">PUBLISHING</span>
          </div>

          <div className="smm-office-room smm-room-centre">
            <div className="smm-plant"><i /><i /><i /></div>
            <div className="smm-agent smm-agent-walker"><div className="smm-agent-head"><i /></div><div className="smm-agent-body"><i /></div><div className="smm-agent-legs"><i /><i /></div></div>
            <div className="smm-agent smm-agent-coffee"><div className="smm-agent-head"><i /></div><div className="smm-agent-body"><i /></div><div className="smm-agent-legs"><i /><i /></div><span className="smm-cup" /></div>
            <span className="smm-agent-tag">CONTENT TEAM</span>
          </div>

          <div className="smm-office-room smm-room-right">
            <div className="smm-desk"><div className="smm-monitor"><i /></div><div className="smm-keyboard" /></div>
            <Agent className="smm-agent-analyst" label="Analytics agent reviewing performance" />
            <div className="smm-sofa"><i /></div>
            <Agent className="smm-agent-break" label="Scheduler agent taking a short break" />
            <span className="smm-agent-tag">MEDIA / ANALYTICS</span>
          </div>
        </div>
        <div className="smm-floor-footer"><span>CONTENT</span><span>MEDIA</span><span>SCHEDULING</span><span>QUALITY CONTROL</span></div>
      </div>

      <div className="smm-floor smm-floor-glass smm-floor-bottom">
        <div className="smm-glass-reflection" />
        <span className="smm-floor-number">01</span><span className="smm-floor-caption">COMMUNITY & SUPPORT</span>
      </div>
      <div className="smm-building-base"><span>VENTSPILS ARENA / DIGITAL CAMPUS</span><span>LATVIA · 2026</span></div>
    </div>


    <div className="smm-workspace">
      <div className="smm-workspace-title">
        <div><span className="smm-eyebrow">WORKSPACE / 02.1</span><h3>{ru ? "ЦЕНТР УПРАВЛЕНИЯ КОНТЕНТОМ" : "CONTENT CONTROL ROOM"}</h3><p>{ru ? "ИДЕИ · ПРОМПТЫ · УЛУЧШЕНИЯ · ПЛАН ПУБЛИКАЦИЙ" : "IDEAS · PROMPTS · IMPROVEMENTS · PUBLISHING PLAN"}</p></div>
        <span className="smm-workspace-status"><i /> EDITORIAL BOARD</span>
      </div>

      <div className="smm-workspace-grid">
        <article className="smm-work-card smm-ideas-card">
          <div className="smm-work-card-head"><span>01 / IDEA LAB</span><b>IDEAS</b></div>
          <h4>{ru ? "ЧТО СОЗДАЁМ ДАЛЬШЕ?" : "WHAT SHOULD WE CREATE?"}</h4>
          <ul>
            <li><b>{ru ? "АНОНС ТУРНИРА" : "TOURNAMENT DROP"}</b><span>{ru ? "Анонсируй следующий турнир коротким кинематографичным тизером и укажи дату регистрации." : "Announce the next tournament with a short cinematic teaser and registration date."}</span></li>
            <li><b>{ru ? "ИГРОК НЕДЕЛИ" : "PLAYER SPOTLIGHT"}</b><span>{ru ? "Знакомь аудиторию с участниками, командами и яркими моментами сообщества." : "Introduce participants, teams and standout moments from the community."}</span></li>
            <li><b>{ru ? "ЗА КУЛИСАМИ ARENA" : "BEHIND THE ARENA"}</b><span>{ru ? "Показывай подготовку, оборудование, площадку и людей, которые создают события." : "Show preparation, equipment, venue setup and the people behind each event."}</span></li>
            <li><b>{ru ? "ЕЖЕНЕДЕЛЬНЫЙ ДАЙДЖЕСТ" : "WEEKLY ARENA UPDATE"}</b><span>{ru ? "Краткая сводка: регистрации, ближайшие события и важные новости." : "One compact recap: registrations, upcoming events and important news."}</span></li>
          </ul>
        </article>

        <article className="smm-work-card smm-prompts-card">
          <div className="smm-work-card-head"><span>02 / PROMPT LIBRARY</span><b>AI INPUTS</b></div>
          <h4>{ru ? "ГОТОВЫЕ ПРОМПТЫ" : "READY-TO-USE PROMPTS"}</h4>
          <div className="smm-prompt-item">
            <b>01 — SOCIAL POST</b>
            <p>Create a premium, concise Latvian social media post for VENTSPILS ARENA. Focus on the tournament platform, make the key information clear, add a strong opening line and one direct call to action. No hashtags, no emojis, no exaggerated claims.</p>
            <button type="button" onClick={() => navigator.clipboard?.writeText("Create a premium, concise Latvian social media post for VENTSPILS ARENA. Focus on the tournament platform, make the key information clear, add a strong opening line and one direct call to action. No hashtags, no emojis, no exaggerated claims.")}>{ru ? "КОПИРОВАТЬ ПРОМПТ ↗" : "COPY PROMPT ↗"}</button>
          </div>
          <div className="smm-prompt-item">
            <b>02 — VIDEO CONCEPT</b>
            <p>Develop a 10–15 second premium motion-design concept for VENTSPILS ARENA. The platform supports multiple games and tournament formats. Use a minimal, cinematic visual direction and finish with a clear registration call to action.</p>
            <button type="button" onClick={() => navigator.clipboard?.writeText("Develop a 10–15 second premium motion-design concept for VENTSPILS ARENA. The platform supports multiple games and tournament formats. Use a minimal, cinematic visual direction and finish with a clear registration call to action.")}>COPY PROMPT ↗</button>
          </div>
          <div className="smm-prompt-item">
            <b>03 — CONTENT AUDIT</b>
            <p>Review this VENTSPILS ARENA post. Identify what is unclear, weak or missing. Improve the hook, structure, visual direction and call to action. Keep the brand voice direct, modern and professional.</p>
            <button type="button" onClick={() => navigator.clipboard?.writeText("Review this VENTSPILS ARENA post. Identify what is unclear, weak or missing. Improve the hook, structure, visual direction and call to action. Keep the brand voice direct, modern and professional.")}>COPY PROMPT ↗</button>
          </div>
        </article>

        <article className="smm-work-card smm-improve-card">
          <div className="smm-work-card-head"><span>03 / QUALITY CONTROL</span><b>IMPROVEMENTS</b></div>
          <h4>{ru ? "ЧТО НУЖНО УЛУЧШИТЬ?" : "WHAT NEEDS TO BE BETTER?"}</h4>
          <ul>
            <li><b>{ru ? "СИЛЬНОЕ НАЧАЛО" : "STRONGER OPENING"}</b><span>{ru ? "Первые 2 секунды каждого Reels должны раскрывать событие или вызывать интерес." : "First 2 seconds of every Reel must communicate the event or create curiosity."}</span></li>
            <li><b>{ru ? "ОДНО ГЛАВНОЕ СООБЩЕНИЕ" : "ONE CLEAR MESSAGE"}</b><span>{ru ? "Не смешивай регистрацию, правила и анонсы в одной перегруженной публикации." : "Avoid mixing registration, rules and announcements in one overloaded post."}</span></li>
            <li><b>{ru ? "ЕДИНЫЙ ВИЗУАЛЬНЫЙ СТИЛЬ" : "CONSISTENT VISUALS"}</b><span>{ru ? "Сохраняй единую типографику, отступы и фирменное сочетание графитового и красного." : "Keep typography, spacing and the dark graphite / red identity consistent."}</span></li>
            <li><b>{ru ? "ПОНЯТНЫЙ ПРИЗЫВ К ДЕЙСТВИЮ" : "REAL CALL TO ACTION"}</b><span>{ru ? "Предлагай одно действие: зарегистрироваться, посмотреть расписание или перейти на платформу." : "Use one next step: register, view the schedule or visit the platform."}</span></li>
            <li><b>{ru ? "ПРОВЕРКА ПЕРЕД ПУБЛИКАЦИЕЙ" : "CHECK BEFORE POSTING"}</b><span>{ru ? "Проверь даты, цены, формат игры, ссылку на регистрацию и латышскую орфографию." : "Verify dates, prices, game format, registration link and Latvian spelling."}</span></li>
          </ul>
        </article>

        <article className="smm-work-card smm-publish-plan-card">
          <div className="smm-work-card-head"><span>04 / RELEASE DESK</span><b>{ru ? "ПЛАН ПУБЛИКАЦИЙ" : "PUBLISHING PLAN"}</b></div>
          <h4>{ru ? "ПЕРЕД ВЫХОДОМ КОНТЕНТА" : "BEFORE CONTENT GOES LIVE"}</h4>
          <div className="smm-release-steps">
            <div><i>01</i><span><b>{ru ? "ИДЕЯ ВЫБРАНА" : "IDEA SELECTED"}</b><small>{ru ? "Определи цель и аудиторию" : "Choose the objective and audience"}</small></span><em>PLANNING</em></div>
            <div><i>02</i><span><b>{ru ? "КОНТЕНТ ПОДГОТОВЛЕН" : "CONTENT PREPARED"}</b><small>{ru ? "Текст, визуал и видео готовы" : "Text, visual and video are ready"}</small></span><em>IN PROGRESS</em></div>
            <div><i>03</i><span><b>{ru ? "ПРОВЕРКА КАЧЕСТВА" : "QUALITY CHECK"}</b><small>{ru ? "Проверь факты, язык и ссылки" : "Check facts, language and links"}</small></span><em>REQUIRED</em></div>
            <div><i>04</i><span><b>{ru ? "ГОТОВО К ПУБЛИКАЦИИ" : "READY TO PUBLISH"}</b><small>{ru ? "Финальное подтверждение перед выпуском" : "Final approval before release"}</small></span><em>WAITING</em></div>
          </div>
          <p className="smm-work-card-foot">{ru ? "Это планировщик. Прямая публикация в Instagram пока не подключена." : "Planning board only — direct Instagram publishing is not connected yet."}</p>
        </article>
      </div>
    </div>

    <div className="smm-agent-console">
      <div className="smm-agent-console-head"><div><span className="smm-eyebrow">AI WORKFORCE</span><h3>{ru ? "АКТИВНОСТЬ ОФИСА" : "OFFICE ACTIVITY"}</h3></div><span className="smm-office-live"><i /> ANIMATED PREVIEW</span></div>
      <div className="smm-agent-list">
        {employees.map(([name, letter, area, status]) => <article key={name}>
          <span className="smm-agent-avatar">{letter}</span>
          <div><b>{name}</b><small>{area}</small></div>
          <em>{status}</em>
        </article>)}
      </div>
      <p className="smm-office-note">Animated office concept. Character movement is currently a visual simulation; live task states and publishing controls will be connected as the workflow modules are implemented.</p>
    </div>
  </section>;
}
