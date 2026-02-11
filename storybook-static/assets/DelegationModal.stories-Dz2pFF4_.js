import{j as e,c as _}from"./cn-B2basOrb.js";import{r as m}from"./iframe-BOPWtB8I.js";import{B as g}from"./Button-qO55PykB.js";import{B as q}from"./Badge-rM03HCIj.js";import{A as M}from"./Avatar-BvWmZ9tu.js";import{S as J}from"./SpecPreview-BTf1VPjV.js";import{S as F}from"./sparkles-ML7u1RR3.js";import{X as E}from"./x-ERcmw9PN.js";import{L}from"./loader-circle-DreQ49VD.js";import{T as $}from"./triangle-alert-B1hhJeGD.js";import{C as f}from"./circle-check-CCdiWj4A.js";import{B as G}from"./bot-Cn_txRPx.js";import{c as P}from"./createLucideIcon-bxHlAGR8.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./chevron-up-CN8KCsqn.js";import"./chevron-down-atK2gpCn.js";import"./square-check-big-d8eAiu1M.js";import"./file-text-CvV1YW7I.js";import"./clock-EOyvPQjs.js";import"./external-link-DkV9_qkR.js";const H=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],U=P("arrow-right",H),S=({isOpen:s,onClose:i,task:h,spec:n,agents:o,recommendedAgentId:l,isGeneratingSpec:A=!1,onDelegate:I,onRequestChanges:T})=>{const[d,D]=m.useState(l||null),[a,p]=m.useState("review");if(m.useEffect(()=>{l&&D(l)},[l]),m.useEffect(()=>{s&&p("review")},[s]),!s)return null;const u=o.filter(t=>t.status!=="offline"),r=o.find(t=>t.id===d),z=()=>{u.length===1?I(u[0].id):p(d?"confirm":"select-agent")},B=()=>{d&&I(d)};return e.jsxs("div",{className:"fixed inset-0 z-50 flex items-center justify-center",children:[e.jsx("div",{className:"absolute inset-0 bg-black/60 backdrop-blur-sm",onClick:i}),e.jsxs("div",{className:"relative w-full max-w-2xl max-h-[90vh] overflow-hidden bg-nova-bg-secondary border border-border-subtle rounded-xl shadow-2xl",children:[e.jsxs("div",{className:"flex items-center justify-between p-4 border-b border-border-subtle",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2 rounded-lg bg-accent-cyan/20",children:e.jsx(F,{className:"h-5 w-5 text-accent-cyan"})}),e.jsxs("div",{children:[e.jsxs("h2",{className:"text-lg font-semibold text-text-primary",children:[a==="review"&&"Review Specification",a==="select-agent"&&"Select Agent",a==="confirm"&&"Confirm Delegation"]}),e.jsx("p",{className:"text-sm text-text-muted",children:h.title})]})]}),e.jsx("button",{onClick:i,className:"p-2 rounded-lg hover:bg-nova-hover transition-colors text-text-muted",children:e.jsx(E,{className:"h-5 w-5"})})]}),e.jsxs("div",{className:"p-4 overflow-y-auto max-h-[calc(90vh-180px)]",children:[A&&e.jsxs("div",{className:"flex flex-col items-center justify-center py-12",children:[e.jsx(L,{className:"h-12 w-12 text-accent-cyan animate-spin mb-4"}),e.jsx("p",{className:"text-text-primary font-medium",children:"Generating Specification..."}),e.jsx("p",{className:"text-sm text-text-muted mt-1",children:"AI is analyzing the task and creating a detailed plan"})]}),!A&&a==="review"&&n&&e.jsxs("div",{className:"space-y-4",children:[e.jsx(J,{changeId:n.changeId,title:n.title,status:n.status,summary:n.summary,requirements:n.requirements,checklist:n.checklist,expanded:!0}),n.requirements&&n.requirements.filter(t=>t.priority==="must").length>5&&e.jsxs("div",{className:"flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg",children:[e.jsx($,{className:"h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5"}),e.jsxs("div",{children:[e.jsx("p",{className:"text-sm font-medium text-yellow-500",children:"Complex Task Detected"}),e.jsx("p",{className:"text-xs text-text-muted mt-1",children:"This spec has many must-have requirements. Consider breaking it into smaller tasks."})]})]})]}),a==="select-agent"&&e.jsxs("div",{className:"space-y-4",children:[e.jsx("p",{className:"text-sm text-text-muted",children:"Choose an agent to execute this task:"}),e.jsx("div",{className:"space-y-2",children:o.map(t=>{const W=t.id===l,R=t.id===d,C=t.status!=="offline";return e.jsxs("button",{onClick:()=>C&&D(t.id),disabled:!C,className:_("w-full flex items-center gap-3 p-3 rounded-lg border transition-all",R?"bg-accent-cyan/10 border-accent-cyan":"bg-nova-card border-border-subtle hover:border-border-hover",!C&&"opacity-50 cursor-not-allowed"),children:[e.jsx(M,{src:t.avatar,alt:t.name,fallback:t.name.slice(0,2),status:t.status,size:"md"}),e.jsxs("div",{className:"flex-1 text-left",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"font-medium text-text-primary",children:t.name}),W&&e.jsx(q,{variant:"primary",size:"sm",children:"Recommended"}),t.status==="busy"&&e.jsx(q,{variant:"warning",size:"sm",children:"Busy"})]}),e.jsx("p",{className:"text-xs text-text-muted",children:t.role}),t.specialties&&e.jsx("div",{className:"flex gap-1 mt-1",children:t.specialties.slice(0,3).map(O=>e.jsx(q,{variant:"default",size:"sm",children:O},O))})]}),R&&e.jsx(f,{className:"h-5 w-5 text-accent-cyan"})]},t.id)})}),u.length===0&&e.jsxs("div",{className:"text-center py-8",children:[e.jsx(G,{className:"h-12 w-12 text-text-muted mx-auto mb-3"}),e.jsx("p",{className:"text-text-primary font-medium",children:"No Agents Available"}),e.jsx("p",{className:"text-sm text-text-muted mt-1",children:"All agents are currently offline. Please try again later."})]})]}),a==="confirm"&&r&&e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"flex items-center justify-center gap-4 py-6",children:[e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"p-3 rounded-full bg-nova-card border border-border-subtle mb-2 mx-auto w-fit",children:e.jsx(F,{className:"h-8 w-8 text-accent-cyan"})}),e.jsx("p",{className:"text-sm text-text-muted",children:"Spec"}),e.jsx("p",{className:"text-text-primary font-medium",children:n?.changeId})]}),e.jsx(U,{className:"h-6 w-6 text-text-muted"}),e.jsxs("div",{className:"text-center",children:[e.jsx(M,{src:r.avatar,alt:r.name,fallback:r.name.slice(0,2),status:r.status,size:"lg",className:"mx-auto mb-2"}),e.jsx("p",{className:"text-sm text-text-muted",children:"Agent"}),e.jsx("p",{className:"text-text-primary font-medium",children:r.name})]})]}),e.jsxs("div",{className:"p-4 bg-nova-card rounded-lg border border-border-subtle",children:[e.jsx("h4",{className:"text-sm font-medium text-text-primary mb-2",children:"What will happen:"}),e.jsxs("ul",{className:"space-y-2 text-sm text-text-secondary",children:[e.jsxs("li",{className:"flex items-center gap-2",children:[e.jsx(f,{className:"h-4 w-4 text-accent-green"}),"Spec will be marked as approved"]}),e.jsxs("li",{className:"flex items-center gap-2",children:[e.jsx(f,{className:"h-4 w-4 text-accent-green"}),r.name," will begin executing the checklist"]}),e.jsxs("li",{className:"flex items-center gap-2",children:[e.jsx(f,{className:"h-4 w-4 text-accent-green"}),"You'll see real-time progress updates"]})]})]})]})]}),e.jsxs("div",{className:"flex items-center justify-between p-4 border-t border-border-subtle bg-nova-bg",children:[e.jsx("div",{children:a!=="review"&&e.jsx(g,{variant:"ghost",onClick:()=>p(a==="confirm"?"select-agent":"review"),children:"Back"})}),e.jsxs("div",{className:"flex items-center gap-2",children:[a==="review"&&!A&&e.jsxs(e.Fragment,{children:[T&&e.jsx(g,{variant:"secondary",onClick:T,children:"Request Changes"}),e.jsx(g,{variant:"primary",onClick:z,disabled:!n,children:u.length===1?`Approve & Delegate to ${u[0]?.name}`:"Approve & Select Agent"})]}),a==="select-agent"&&e.jsx(g,{variant:"primary",onClick:()=>p("confirm"),disabled:!d,children:"Continue"}),a==="confirm"&&e.jsxs(g,{variant:"primary",onClick:B,children:[e.jsx(G,{className:"h-4 w-4 mr-2"}),"Delegate to ",r?.name]})]})]})]})]})};S.__docgenInfo={description:"",methods:[],displayName:"DelegationModal",props:{isOpen:{required:!0,tsType:{name:"boolean"},description:"Modal open state"},onClose:{required:!0,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"Close callback"},task:{required:!0,tsType:{name:"signature",type:"object",raw:`{
  id: string
  title: string
  description?: string
}`,signature:{properties:[{key:"id",value:{name:"string",required:!0}},{key:"title",value:{name:"string",required:!0}},{key:"description",value:{name:"string",required:!1}}]}},description:"Task being delegated"},spec:{required:!1,tsType:{name:"signature",type:"object",raw:`{
  changeId: string
  title: string
  status: SpecStatus
  summary?: string
  requirements?: SpecRequirement[]
  checklist?: SpecChecklistItem[]
}`,signature:{properties:[{key:"changeId",value:{name:"string",required:!0}},{key:"title",value:{name:"string",required:!0}},{key:"status",value:{name:"SpecStatus",required:!0}},{key:"summary",value:{name:"string",required:!1}},{key:"requirements",value:{name:"Array",elements:[{name:"SpecRequirement"}],raw:"SpecRequirement[]",required:!1}},{key:"checklist",value:{name:"Array",elements:[{name:"SpecChecklistItem"}],raw:"SpecChecklistItem[]",required:!1}}]}},description:"Generated spec (if available)"},agents:{required:!0,tsType:{name:"Array",elements:[{name:"Agent"}],raw:"Agent[]"},description:"Available agents for delegation"},recommendedAgentId:{required:!1,tsType:{name:"string"},description:"Recommended agent ID"},isGeneratingSpec:{required:!1,tsType:{name:"boolean"},description:"Is spec being generated",defaultValue:{value:"false",computed:!1}},onDelegate:{required:!0,tsType:{name:"signature",type:"function",raw:"(agentId: string) => void",signature:{arguments:[{type:{name:"string"},name:"agentId"}],return:{name:"void"}}},description:"Approve and delegate callback"},onRequestChanges:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"Request changes to spec"}}};const ye={title:"Organisms/DelegationModal",component:S,tags:["autodocs"],parameters:{layout:"fullscreen"}},c=[{id:"friday-001",name:"Friday",role:"Strategic Analysis AI",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"online",specialties:["frontend","react","typescript"]},{id:"nova-001",name:"Nova",role:"Lead Coordinator",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",status:"online",specialties:["architecture","planning"]},{id:"shuri-001",name:"Shuri",role:"Product Manager AI",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",status:"busy",specialties:["product","ux"]},{id:"loki-001",name:"Loki",role:"Content Creator AI",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=loki",status:"offline",specialties:["content","documentation"]}],w={changeId:"add-dark-mode",title:"Add Dark Mode to Settings",status:"draft",summary:"Implement a dark mode toggle in the settings page that allows users to switch between light and dark themes.",requirements:[{id:"req-001",description:"Toggle switch in settings page",priority:"must",status:"pending"},{id:"req-002",description:"Persist preference to localStorage",priority:"must",status:"pending"},{id:"req-003",description:"Respect system preference on first visit",priority:"should",status:"pending"},{id:"req-004",description:"Smooth transition animation",priority:"could",status:"pending"}],checklist:[{id:"task-001",task:"Create ThemeContext with light/dark modes",completed:!1},{id:"task-002",task:"Add CSS variables for both themes",completed:!1},{id:"task-003",task:"Create toggle component in Settings",completed:!1},{id:"task-004",task:"Implement localStorage persistence",completed:!1},{id:"task-005",task:"Add system preference detection",completed:!1},{id:"task-006",task:"Add transition animations",completed:!1},{id:"task-007",task:"Write unit tests",completed:!1},{id:"task-008",task:"Update documentation",completed:!1}]},x={id:"task-dark-mode-001",title:"Add dark mode to settings",description:"Implement a dark mode toggle in the settings page"},y={args:{isOpen:!0,onClose:()=>console.log("Close"),task:x,spec:w,agents:c,recommendedAgentId:"friday-001",onDelegate:s=>console.log("Delegate to:",s),onRequestChanges:()=>console.log("Request changes")}},v={args:{isOpen:!0,onClose:()=>console.log("Close"),task:x,agents:c,isGeneratingSpec:!0,onDelegate:s=>console.log("Delegate to:",s)}},k={args:{isOpen:!0,onClose:()=>console.log("Close"),task:x,spec:w,agents:[c[0]],onDelegate:s=>console.log("Delegate to:",s)}},b={args:{isOpen:!0,onClose:()=>console.log("Close"),task:x,spec:w,agents:c.map(s=>({...s,status:"offline"})),onDelegate:s=>console.log("Delegate to:",s)}},j={args:{isOpen:!0,onClose:()=>console.log("Close"),task:{id:"task-complex-001",title:"Implement full authentication system",description:"Add OAuth2, JWT, and session management"},spec:{changeId:"implement-auth-system",title:"Implement Full Authentication System",status:"draft",summary:"Complete authentication system with OAuth2 providers, JWT tokens, and session management.",requirements:[{id:"req-001",description:"OAuth2 with Google",priority:"must",status:"pending"},{id:"req-002",description:"OAuth2 with GitHub",priority:"must",status:"pending"},{id:"req-003",description:"JWT access tokens",priority:"must",status:"pending"},{id:"req-004",description:"Refresh token rotation",priority:"must",status:"pending"},{id:"req-005",description:"Session management",priority:"must",status:"pending"},{id:"req-006",description:"Rate limiting",priority:"must",status:"pending"},{id:"req-007",description:"CSRF protection",priority:"should",status:"pending"},{id:"req-008",description:"MFA support",priority:"could",status:"pending"}],checklist:Array.from({length:15},(s,i)=>({id:`task-${i+1}`,task:`Implementation step ${i+1}`,completed:!1}))},agents:c,recommendedAgentId:"nova-001",onDelegate:s=>console.log("Delegate to:",s),onRequestChanges:()=>console.log("Request changes")}},N={render:()=>{const[s,i]=m.useState(!0),[h,n]=m.useState(null);if(h){const o=c.find(l=>l.id===h);return e.jsx("div",{className:"flex items-center justify-center h-screen bg-nova-bg",children:e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-6xl mb-4",children:"🚀"}),e.jsxs("h2",{className:"text-xl font-semibold text-text-primary mb-2",children:["Task Delegated to ",o?.name,"!"]}),e.jsx("p",{className:"text-text-muted mb-4",children:"The agent will now execute the specification."}),e.jsx("button",{onClick:()=>{n(null),i(!0)},className:"text-accent-cyan hover:underline",children:"Try again"})]})})}return e.jsxs("div",{className:"h-screen bg-nova-bg",children:[e.jsx(S,{isOpen:s,onClose:()=>i(!1),task:x,spec:w,agents:c,recommendedAgentId:"friday-001",onDelegate:o=>{i(!1),setTimeout(()=>n(o),300)},onRequestChanges:()=>alert("Requesting changes to spec...")}),!s&&e.jsx("div",{className:"flex items-center justify-center h-full",children:e.jsx("button",{onClick:()=>i(!0),className:"px-4 py-2 bg-accent-cyan text-white rounded-lg",children:"Open Delegation Modal"})})]})}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    spec: mockSpec,
    agents: mockAgents,
    recommendedAgentId: 'friday-001',
    onDelegate: agentId => console.log('Delegate to:', agentId),
    onRequestChanges: () => console.log('Request changes')
  }
}`,...y.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    agents: mockAgents,
    isGeneratingSpec: true,
    onDelegate: agentId => console.log('Delegate to:', agentId)
  }
}`,...v.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    spec: mockSpec,
    agents: [mockAgents[0]],
    // Only Friday available
    onDelegate: agentId => console.log('Delegate to:', agentId)
  }
}`,...k.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    spec: mockSpec,
    agents: mockAgents.map(a => ({
      ...a,
      status: 'offline' as const
    })),
    onDelegate: agentId => console.log('Delegate to:', agentId)
  }
}`,...b.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: {
      id: 'task-complex-001',
      title: 'Implement full authentication system',
      description: 'Add OAuth2, JWT, and session management'
    },
    spec: {
      changeId: 'implement-auth-system',
      title: 'Implement Full Authentication System',
      status: 'draft' as const,
      summary: 'Complete authentication system with OAuth2 providers, JWT tokens, and session management.',
      requirements: [{
        id: 'req-001',
        description: 'OAuth2 with Google',
        priority: 'must' as const,
        status: 'pending' as const
      }, {
        id: 'req-002',
        description: 'OAuth2 with GitHub',
        priority: 'must' as const,
        status: 'pending' as const
      }, {
        id: 'req-003',
        description: 'JWT access tokens',
        priority: 'must' as const,
        status: 'pending' as const
      }, {
        id: 'req-004',
        description: 'Refresh token rotation',
        priority: 'must' as const,
        status: 'pending' as const
      }, {
        id: 'req-005',
        description: 'Session management',
        priority: 'must' as const,
        status: 'pending' as const
      }, {
        id: 'req-006',
        description: 'Rate limiting',
        priority: 'must' as const,
        status: 'pending' as const
      }, {
        id: 'req-007',
        description: 'CSRF protection',
        priority: 'should' as const,
        status: 'pending' as const
      }, {
        id: 'req-008',
        description: 'MFA support',
        priority: 'could' as const,
        status: 'pending' as const
      }],
      checklist: Array.from({
        length: 15
      }, (_, i) => ({
        id: \`task-\${i + 1}\`,
        task: \`Implementation step \${i + 1}\`,
        completed: false
      }))
    },
    agents: mockAgents,
    recommendedAgentId: 'nova-001',
    onDelegate: agentId => console.log('Delegate to:', agentId),
    onRequestChanges: () => console.log('Request changes')
  }
}`,...j.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [isOpen, setIsOpen] = React.useState(true);
    const [delegatedTo, setDelegatedTo] = React.useState<string | null>(null);
    if (delegatedTo) {
      const agent = mockAgents.find(a => a.id === delegatedTo);
      return <div className="flex items-center justify-center h-screen bg-nova-bg">
          <div className="text-center">
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Task Delegated to {agent?.name}!
            </h2>
            <p className="text-text-muted mb-4">
              The agent will now execute the specification.
            </p>
            <button onClick={() => {
            setDelegatedTo(null);
            setIsOpen(true);
          }} className="text-accent-cyan hover:underline">
              Try again
            </button>
          </div>
        </div>;
    }
    return <div className="h-screen bg-nova-bg">
        <DelegationModal isOpen={isOpen} onClose={() => setIsOpen(false)} task={mockTask} spec={mockSpec} agents={mockAgents} recommendedAgentId="friday-001" onDelegate={agentId => {
        setIsOpen(false);
        setTimeout(() => setDelegatedTo(agentId), 300);
      }} onRequestChanges={() => alert('Requesting changes to spec...')} />

        {!isOpen && <div className="flex items-center justify-center h-full">
            <button onClick={() => setIsOpen(true)} className="px-4 py-2 bg-accent-cyan text-white rounded-lg">
              Open Delegation Modal
            </button>
          </div>}
      </div>;
  }
}`,...N.parameters?.docs?.source}}};const ve=["ReviewSpec","GeneratingSpec","SingleAgentAvailable","NoAgentsAvailable","ComplexSpec","DelegationFlow"];export{j as ComplexSpec,N as DelegationFlow,v as GeneratingSpec,b as NoAgentsAvailable,y as ReviewSpec,k as SingleAgentAvailable,ve as __namedExportsOrder,ye as default};
