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

export default function PublishingOffice() {
  return <section className="smm-publish-office">
    <div className="smm-section-head smm-publish-heading">
      <div><span className="smm-eyebrow">MODULE / 02</span><h2>PUBLISHING HQ</h2><p>THE SOCIAL MEDIA OPERATIONS FLOOR</p></div>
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

    <div className="smm-agent-console">
      <div className="smm-agent-console-head"><div><span className="smm-eyebrow">AI WORKFORCE</span><h3>OFFICE ACTIVITY</h3></div><span className="smm-office-live"><i /> ANIMATED PREVIEW</span></div>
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
