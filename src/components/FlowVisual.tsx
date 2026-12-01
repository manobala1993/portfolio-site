/** Animated "live integration" diagram for the hero: records travel Salesforce → MuleSoft → downstream systems. Pure SVG + SMIL, no JS. */
export default function FlowVisual() {
  return (
    <div className="glass flow" role="img" aria-label="Animated diagram: data flowing from Salesforce through MuleSoft to Snowflake and SAP">
      <div className="flow-top"><i /><i /><i /><span>integration-flow.xml</span></div>
      <svg viewBox="0 0 400 300">
        <defs>
          <path id="w1" d="M105 150 C 150 150, 150 150, 190 150" />
          <path id="w2" d="M250 150 C 290 150, 290 70, 320 70" />
          <path id="w3" d="M250 150 C 290 150, 290 230, 320 230" />
          <path id="w4" d="M100 70 C 150 70, 150 120, 190 140" />
        </defs>
        <g className="wire"><use href="#w1" /><use href="#w2" /><use href="#w3" /><use href="#w4" /></g>

        <g className="node"><rect x="20" y="118" width="86" height="64" rx="16" /><text x="63" y="146">Salesforce</text><text x="63" y="164" className="sub">Opportunity</text></g>
        <g className="node"><rect x="190" y="112" width="62" height="76" rx="16" /><text x="221" y="144">Mule</text><text x="221" y="162" className="sub">DataWeave</text></g>
        <g className="node"><rect x="320" y="38" width="70" height="64" rx="16" /><text x="355" y="66">Snowflake</text><text x="355" y="84" className="sub">warehouse</text></g>
        <g className="node"><rect x="320" y="198" width="70" height="64" rx="16" /><text x="355" y="226">SAP</text><text x="355" y="244" className="sub">ledger</text></g>
        <g className="node"><rect x="20" y="40" width="80" height="60" rx="16" /><text x="60" y="66">Events</text><text x="60" y="84" className="sub">platform</text></g>

        <circle r="4.5" className="packet"><animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#w1" /></animateMotion></circle>
        <circle r="4.5" className="packet" ><animateMotion dur="2.6s" begin="-1.3s" repeatCount="indefinite"><mpath href="#w1" /></animateMotion></circle>
        <circle r="4.5" className="packet b"><animateMotion dur="2.4s" begin="-0.4s" repeatCount="indefinite"><mpath href="#w2" /></animateMotion></circle>
        <circle r="4.5" className="packet b"><animateMotion dur="2.9s" begin="-1.1s" repeatCount="indefinite"><mpath href="#w3" /></animateMotion></circle>
        <circle r="4.5" className="packet"><animateMotion dur="3s" begin="-0.7s" repeatCount="indefinite"><mpath href="#w4" /></animateMotion></circle>
      </svg>
      <div className="flow-log"><span><b>200 OK</b> · POST /opportunities</span><span>JWT bearer · 142 ms</span></div>
    </div>
  );
}
