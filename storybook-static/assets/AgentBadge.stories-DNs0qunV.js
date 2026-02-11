import{j as e}from"./cn-B2basOrb.js";import{A as a,a as v}from"./AgentBadge-ecQHBmuC.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";import"./Avatar-BvWmZ9tu.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./Badge-rM03HCIj.js";import"./loader-circle-DreQ49VD.js";import"./createLucideIcon-bxHlAGR8.js";import"./zap-CGQfLm5o.js";const L={title:"Molecules/AgentBadge",component:a,tags:["autodocs"],argTypes:{status:{control:"select",options:["online","offline","busy","idle","processing"]},variant:{control:"select",options:["default","card","interactive"]},size:{control:"select",options:["sm","md","lg"]}}},r={args:{name:"Friday",role:"Strategic Analysis AI",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"online"}},s={args:{name:"Friday",role:"Strategic Analysis AI",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"online",roleBadge:"Core"}},o={args:{name:"Shuri",role:"Product Manager AI",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",status:"processing",roleBadge:"AI Agent"}},n={args:{name:"Nova",role:"Lead Coordinator",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",status:"online",speaking:!0}},i={args:{name:"Loki",role:"Content Creator AI",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=loki",status:"idle",variant:"card"}},c={args:{name:"Agent X7",role:"Security Monitor",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=x7",status:"online",variant:"interactive",roleBadge:"Guard"}},d={render:()=>e.jsx(v,{name:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"online"})},l={render:()=>e.jsxs("div",{className:"flex flex-col gap-2 w-64",children:[e.jsx(a,{name:"Nova",role:"Lead Coordinator",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",status:"online",variant:"interactive"}),e.jsx(a,{name:"Friday",role:"Strategic Analysis",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"processing",variant:"interactive",roleBadge:"Core"}),e.jsx(a,{name:"Shuri",role:"Product Manager",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",status:"idle",variant:"interactive"}),e.jsx(a,{name:"Loki",role:"Content Creator",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=loki",status:"offline",variant:"interactive"})]})},p={render:()=>e.jsxs("div",{className:"bg-nova-bg-secondary rounded-lg p-2 w-72 border border-border-subtle",children:[e.jsx("div",{className:"text-xs text-text-muted px-2 py-1 mb-1",children:"SELECT AGENT"}),[{name:"Friday",role:"Strategic Analysis AI",seed:"friday",status:"online"},{name:"Fritz",role:"Hardware Integration",seed:"fritz",status:"offline"},{name:"Frida Kahlo AI",role:"Creative Synthesis",seed:"frida",status:"idle"}].map(t=>e.jsx(a,{name:t.name,role:t.role,avatarSrc:`https://api.dicebear.com/7.x/bottts/svg?seed=${t.seed}`,status:t.status,variant:"interactive",className:"w-full"},t.name))]})},g={args:{name:"Friday",role:"Strategic Analysis AI",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"online",claudeFlowId:"cf-agent-friday-001",variant:"card"}},m={args:{name:"Friday",role:"Strategic Analysis AI",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"processing",claudeFlowId:"cf-agent-friday-001",isExecuting:!0,runId:"cf-run-abc123",currentSpec:"add-dark-mode",executionProgress:{completed:3,total:8},variant:"card"}},u={render:()=>e.jsxs("div",{className:"flex flex-col gap-2 w-80",children:[e.jsx(a,{name:"Friday",role:"Strategic Analysis",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"processing",claudeFlowId:"cf-agent-friday-001",isExecuting:!0,currentSpec:"add-dark-mode",executionProgress:{completed:5,total:8},variant:"interactive"}),e.jsx(a,{name:"Nova",role:"Lead Coordinator",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",status:"online",claudeFlowId:"cf-agent-nova-001",variant:"interactive"}),e.jsx(a,{name:"Shuri",role:"Product Manager",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",status:"idle",claudeFlowId:"cf-agent-shuri-001",variant:"interactive"}),e.jsx(a,{name:"Loki",role:"Content Creator",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=loki",status:"offline",variant:"interactive"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Friday',
    role: 'Strategic Analysis AI',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    status: 'online'
  }
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Friday',
    role: 'Strategic Analysis AI',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    status: 'online',
    roleBadge: 'Core'
  }
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Shuri',
    role: 'Product Manager AI',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri',
    status: 'processing',
    roleBadge: 'AI Agent'
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Nova',
    role: 'Lead Coordinator',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova',
    status: 'online',
    speaking: true
  }
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Loki',
    role: 'Content Creator AI',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki',
    status: 'idle',
    variant: 'card'
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Agent X7',
    role: 'Security Monitor',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=x7',
    status: 'online',
    variant: 'interactive',
    roleBadge: 'Guard'
  }
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <AgentBadgeCompact name="Friday" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=friday" status="online" />
}`,...d.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-2 w-64">
      <AgentBadge name="Nova" role="Lead Coordinator" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=nova" status="online" variant="interactive" />
      <AgentBadge name="Friday" role="Strategic Analysis" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=friday" status="processing" variant="interactive" roleBadge="Core" />
      <AgentBadge name="Shuri" role="Product Manager" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=shuri" status="idle" variant="interactive" />
      <AgentBadge name="Loki" role="Content Creator" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=loki" status="offline" variant="interactive" />
    </div>
}`,...l.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="bg-nova-bg-secondary rounded-lg p-2 w-72 border border-border-subtle">
      <div className="text-xs text-text-muted px-2 py-1 mb-1">SELECT AGENT</div>
      {[{
      name: 'Friday',
      role: 'Strategic Analysis AI',
      seed: 'friday',
      status: 'online' as const
    }, {
      name: 'Fritz',
      role: 'Hardware Integration',
      seed: 'fritz',
      status: 'offline' as const
    }, {
      name: 'Frida Kahlo AI',
      role: 'Creative Synthesis',
      seed: 'frida',
      status: 'idle' as const
    }].map(agent => <AgentBadge key={agent.name} name={agent.name} role={agent.role} avatarSrc={\`https://api.dicebear.com/7.x/bottts/svg?seed=\${agent.seed}\`} status={agent.status} variant="interactive" className="w-full" />)}
    </div>
}`,...p.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Friday',
    role: 'Strategic Analysis AI',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    status: 'online',
    claudeFlowId: 'cf-agent-friday-001',
    variant: 'card'
  }
}`,...g.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Friday',
    role: 'Strategic Analysis AI',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    status: 'processing',
    claudeFlowId: 'cf-agent-friday-001',
    isExecuting: true,
    runId: 'cf-run-abc123',
    currentSpec: 'add-dark-mode',
    executionProgress: {
      completed: 3,
      total: 8
    },
    variant: 'card'
  }
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-2 w-80">
      <AgentBadge name="Friday" role="Strategic Analysis" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=friday" status="processing" claudeFlowId="cf-agent-friday-001" isExecuting={true} currentSpec="add-dark-mode" executionProgress={{
      completed: 5,
      total: 8
    }} variant="interactive" />
      <AgentBadge name="Nova" role="Lead Coordinator" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=nova" status="online" claudeFlowId="cf-agent-nova-001" variant="interactive" />
      <AgentBadge name="Shuri" role="Product Manager" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=shuri" status="idle" claudeFlowId="cf-agent-shuri-001" variant="interactive" />
      <AgentBadge name="Loki" role="Content Creator" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=loki" status="offline" variant="interactive" />
    </div>
}`,...u.parameters?.docs?.source}}};const N=["Default","WithRoleBadge","Processing","Speaking","CardVariant","Interactive","Compact","AgentList","MentionDropdown","LinkedToClaudeFlow","ExecutingSpec","ClaudeFlowAgentList"];export{l as AgentList,i as CardVariant,u as ClaudeFlowAgentList,d as Compact,r as Default,m as ExecutingSpec,c as Interactive,g as LinkedToClaudeFlow,p as MentionDropdown,o as Processing,n as Speaking,s as WithRoleBadge,N as __namedExportsOrder,L as default};
