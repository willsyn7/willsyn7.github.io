import { line } from 'd3-shape'
import { useId } from 'react'
import './telemetryDiagram.css'

const draw = line<[number, number]>()
const colors = {
  data: '#d2ed98', credentials: '#ffc582', request: '#a1c8ff', response: '#d4aefb', rejected: '#ff9c9c',
} as const

const sections = [
  ['User authentication and data authorization', 'Validate the user’s access token, then authorize access to the requested application. Validate the application identifier, time range, and analysis parameters before retrieving telemetry. Reject unauthenticated, unauthorized, or malformed requests at this boundary. IAM permissions are evaluated separately for the backend’s AWS request.'],
  ['Telemetry retrieval and input validation', 'Retrieve PostgreSQL telemetry for the authorized application and time range. Examples include click coordinates, interaction frequency, referrals, user-agent distributions, engagement patterns, and event timing. Check the schema, required fields, values, and types. Filter malformed records, irrelevant fields, and sensitive information. Detect incomplete data and return an insufficient-data result when necessary.'],
  ['Data preprocessing and prompt construction', 'Calculate counts, referral percentages, frequency changes, frequently used interface elements, and time distributions in the backend. Build structured context from validated aggregates, relevant app context, analysis instructions, and output requirements. Treat telemetry and metadata as untrusted data. Instruct the model to ground findings in the inputs, separate observations from recommendations, and acknowledge missing evidence.'],
  ['AWS authentication, IAM authorization, and Bedrock inference', 'The explicit-key path uses secure server-side configuration for the access key ID and secret. The preferred EC2 workload path uses an instance profile or supported workload identity. The SDK provider chain obtains temporary credentials, including a session token, and refreshes them automatically. Both paths converge at AWS SDK SigV4 signing. Credentials stay off the frontend and out of source. The secret key stays with the signer. AWS authenticates the principal and checks that IAM permits the invocation action on the requested model resource. Bedrock Runtime invokes a managed foundation model and returns the generated response to Express.'],
  ['Output validation and insight delivery', 'Parse the response and check the schema, required fields, and types. Compare numerical claims with the original aggregates and reject unsupported conclusions. A valid schema alone does not establish factual accuracy. Reject invalid results or return an insufficient-data response when evidence is missing. Express formats validated observations, supporting telemetry, interaction patterns, recommendations, and limitations for the React dashboard.'],
] as const

export default function BedrockDiagram() {
  const id = useId()
  const edge = (type: keyof typeof colors, points: [number, number][]) => (
    <path d={draw(points) ?? undefined} fill="none" stroke={colors[type]} strokeWidth="2"
      strokeDasharray={type === 'credentials' ? '6 4' : type === 'rejected' ? '3 4' : undefined}
      markerEnd={`url(#${id}-${type})`} />
  )
  const card = (x: number, y: number, title: string, subtitle: string) => (
    <g className="telemetry-card">
      <rect x={x} y={y} width="156" height="54" rx="8" />
      <text x={x + 78} y={y + 21}>{title}</text>
      <text className="telemetry-detail" x={x + 78} y={y + 40}>{subtitle}</text>
    </g>
  )
  return (
    <section className="telemetry" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Secure Bedrock architecture</h3>
      <p><strong>Proposed production architecture.</strong> The public controller uses encrypted per-user credentials and returns the parsed Bedrock response. Server-configured explicit credentials, a scoped workload role, and the detailed input and output checks below are proposed.</p>
      <div className="telemetry-scroll" tabIndex={0} role="region" aria-label="Scrollable Bedrock architecture diagram">
        <svg viewBox="0 0 1140 825" role="img" aria-labelledby={`${id}-title`}>
          <desc>Five stages inside one Express backend. The adjacent numbered walkthrough describes the data, credentials, AWS inference, and rejection paths.</desc>
          <defs>{Object.entries(colors).map(([key, color]) => (
            <marker key={key} id={`${id}-${key}`} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" fill={color} /></marker>
          ))}</defs>
          <rect className="telemetry-container" x="214" y="16" width="705" height="793" rx="12" />
          <text className="telemetry-heading" x="232" y="44">Express.js REST API · AWS EC2</text>
          {sections.map(([title], i) => (
            <text className="telemetry-heading" key={title} x="238" y={[85, 214, 343, 472, 675][i]}>{i + 1}. {title}</text>
          ))}
          {edge('request', [[180, 132], [240, 132]])}
          {edge('data', [[396, 132], [480, 132]])}
          {edge('rejected', [[636, 132], [722, 132]])}
          {edge('data', [[558, 159], [558, 188], [318, 188], [318, 235]])}
          {edge('data', [[180, 262], [240, 262]])}
          {edge('data', [[396, 262], [480, 262]])}
          {edge('rejected', [[636, 262], [722, 262]])}
          {edge('data', [[558, 289], [558, 315], [318, 315], [318, 365]])}
          {edge('data', [[396, 392], [480, 392]])}
          {edge('request', [[636, 392], [710, 392], [710, 500], [790, 500], [790, 558]])}
          {edge('credentials', [[396, 535], [480, 569]])}
          {edge('credentials', [[396, 618], [480, 581]])}
          {edge('credentials', [[636, 574], [722, 574]])}
          {edge('request', [[878, 574], [966, 574]])}
          {edge('rejected', [[1044, 602], [1044, 624]])}
          {edge('request', [[1044, 548], [1044, 514]])}
          {edge('request', [[1044, 460], [1044, 426]])}
          {edge('response', [[1044, 372], [1044, 350], [936, 350], [936, 690], [318, 690], [318, 703]])}
          {edge('data', [[396, 730], [480, 730]])}
          {edge('rejected', [[318, 757], [318, 786], [800, 786], [800, 757]])}
          {edge('data', [[558, 757], [558, 799], [100, 799], [100, 757]])}
          {card(24, 105, 'React dashboard', 'User access token')}
          {card(240, 105, 'User authentication', 'Browser-to-API boundary')}
          {card(480, 105, 'Data authorization', 'App access + request checks')}
          {card(722, 105, 'Reject request', 'Unauthorized or malformed')}
          {card(24, 235, 'PostgreSQL', 'Telemetry and statistics')}
          {card(240, 235, 'Telemetry retrieval', 'Authorized app and time range')}
          {card(480, 235, 'Input validation', 'Schema and data filtering')}
          {card(722, 235, 'Insufficient data', 'Stop before inference')}
          {card(240, 365, 'Preprocess and aggregate', 'Deterministic calculations')}
          {card(480, 365, 'Prompt construction', 'Structured model context')}
          {card(240, 508, 'Server-side AWS keys', 'Explicit credential path')}
          {card(240, 591, 'EC2 workload role', 'Preferred · temporary keys')}
          {card(480, 547, 'Credential provider', 'Server-side boundary')}
          {card(722, 558, 'AWS SDK · SigV4', 'Signed inference request')}
          {card(966, 548, 'AWS IAM authorization', 'Principal and scoped policy')}
          {card(966, 624, 'Deny invocation', 'Action or model not allowed')}
          {card(966, 460, 'Bedrock Runtime', 'Managed inference API')}
          {card(966, 372, 'Foundation model', 'Managed by AWS')}
          {card(240, 703, 'Response validation', 'Schema and source checks')}
          {card(480, 703, 'Validated insights', 'Format API response')}
          {card(722, 703, 'Reject model output', 'Invalid or unsupported claims')}
          {card(24, 703, 'React dashboard', 'Findings and recommendations')}
        </svg>
      </div>
      <ul className="telemetry-legend" aria-label="Flow types">
        {([['data', 'Telemetry and validated data'], ['credentials', 'Credentials'], ['request', 'Requests'], ['response', 'Generated response'], ['rejected', 'Rejected or insufficient data']] as const).map(([key, label]) => (
          <li key={key}><span style={{ color: colors[key] }}>→</span> {label}</li>
        ))}
      </ul>
      <ol className="contribution-stages">
        {sections.map(([title, description]) => <li key={title}><h4>{title}</h4><p>{description}</p></li>)}
      </ol>
    </section>
  )
}
