import{j as e}from"./cn-B2basOrb.js";import{M as t,S as d}from"./MessageBubble-bRKMsFFQ.js";import{Z as l}from"./zap-CGQfLm5o.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";import"./Avatar-BvWmZ9tu.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./Badge-rM03HCIj.js";import"./bot-Cn_txRPx.js";import"./createLucideIcon-bxHlAGR8.js";import"./smile-VwFEc0bH.js";import"./ellipsis-BlE-8dlF.js";const k={title:"Molecules/MessageBubble",component:t,tags:["autodocs"],argTypes:{variant:{control:"select",options:["default","system","self"]},authorStatus:{control:"select",options:["online","offline","busy","idle","processing"]}},decorators:[u=>e.jsx("div",{className:"max-w-2xl p-4",children:e.jsx(u,{})})]},a={args:{author:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",content:"Analysis of the last dataset is complete. I've indexed 4.2 million entries with a 99.8% confidence interval. Ready for next task.",timestamp:"10:06 AM",isAI:!0,agentBadge:"Core",authorStatus:"online"}},s={args:{author:"Commander",avatarSrc:"https://api.dicebear.com/7.x/avataaars/svg?seed=commander",content:"Status check on regional data synthesis. Who is available?",timestamp:"10:05 AM",authorStatus:"online"}},r={args:{author:"You",content:"Great work, Alpha. Please proceed with synchronization. Keep the load balancers under observation and report any latency spikes above 50ms immediately.",timestamp:"10:25 AM",isSelf:!0}},n={args:{author:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",content:"System deployment of the neural subsystem is complete. All 142 nodes are currently reporting green status.",timestamp:"10:24 AM",isAI:!0,authorStatus:"online",reactions:[{emoji:"👍",count:3,reacted:!0},{emoji:"🚀",count:2},{emoji:"✅",count:1}]}},o={args:{author:"Shuri",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",content:"I've noticed some anomalies in the Q3 reports. Should we schedule a review meeting?",timestamp:"9:45 AM",isAI:!0,authorStatus:"idle",replyCount:5}},i={args:{author:"Agent X7",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=x7",content:`[LOG] Sync sequence initialized.
[LOG] Partitioning data streams...
[LOG] Target: us-east-1-cluster-B
[LOG] Progress: 12%`,timestamp:"10:25 AM",isAI:!0,authorStatus:"processing",variant:"system"}},c={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsx(d,{content:"Nova System initialized. Neural pathways active across 12 distributed nodes.",timestamp:"10:00 AM",icon:e.jsx(l,{className:"h-4 w-4 text-accent-cyan"})}),e.jsx(t,{author:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",content:"All specialized agents are standing by for task allocation.",timestamp:"10:01 AM",isAI:!0,authorStatus:"online"}),e.jsx(t,{author:"Commander",avatarSrc:"https://api.dicebear.com/7.x/avataaars/svg?seed=cmd",content:"Status check on regional data synthesis. Who is available?",timestamp:"10:05 AM",authorStatus:"online"}),e.jsx(t,{author:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",content:"Analysis of the last dataset is complete. I've indexed 4.2 million entries with a 99.8% confidence interval. Ready for next task.",timestamp:"10:06 AM",isAI:!0,agentBadge:"Core",authorStatus:"online",reactions:[{emoji:"👍",count:2},{emoji:"🔥",count:1}]}),e.jsx(t,{author:"You",content:"Excellent. Friday, begin the regional synthesis. Prioritize the US-East cluster.",timestamp:"10:07 AM",isSelf:!0})]})},m={render:()=>e.jsxs("div",{className:"space-y-2",children:[e.jsx(d,{content:"Friday joined the channel",timestamp:"9:00 AM"}),e.jsx(d,{content:"Nova started a voice call",timestamp:"9:15 AM"}),e.jsx(d,{content:"System maintenance completed",timestamp:"9:30 AM",icon:e.jsx(l,{className:"h-4 w-4 text-accent-success"})})]})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    author: 'Friday',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    content: 'Analysis of the last dataset is complete. I\\'ve indexed 4.2 million entries with a 99.8% confidence interval. Ready for next task.',
    timestamp: '10:06 AM',
    isAI: true,
    agentBadge: 'Core',
    authorStatus: 'online'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    author: 'Commander',
    avatarSrc: 'https://api.dicebear.com/7.x/avataaars/svg?seed=commander',
    content: 'Status check on regional data synthesis. Who is available?',
    timestamp: '10:05 AM',
    authorStatus: 'online'
  }
}`,...s.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    author: 'You',
    content: 'Great work, Alpha. Please proceed with synchronization. Keep the load balancers under observation and report any latency spikes above 50ms immediately.',
    timestamp: '10:25 AM',
    isSelf: true
  }
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    author: 'Nova',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova',
    content: 'System deployment of the neural subsystem is complete. All 142 nodes are currently reporting green status.',
    timestamp: '10:24 AM',
    isAI: true,
    authorStatus: 'online',
    reactions: [{
      emoji: '👍',
      count: 3,
      reacted: true
    }, {
      emoji: '🚀',
      count: 2
    }, {
      emoji: '✅',
      count: 1
    }]
  }
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    author: 'Shuri',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri',
    content: 'I\\'ve noticed some anomalies in the Q3 reports. Should we schedule a review meeting?',
    timestamp: '9:45 AM',
    isAI: true,
    authorStatus: 'idle',
    replyCount: 5
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    author: 'Agent X7',
    avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=x7',
    content: '[LOG] Sync sequence initialized.\\n[LOG] Partitioning data streams...\\n[LOG] Target: us-east-1-cluster-B\\n[LOG] Progress: 12%',
    timestamp: '10:25 AM',
    isAI: true,
    authorStatus: 'processing',
    variant: 'system'
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <SystemMessage content="Nova System initialized. Neural pathways active across 12 distributed nodes." timestamp="10:00 AM" icon={<Zap className="h-4 w-4 text-accent-cyan" />} />

      <MessageBubble author="Nova" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=nova" content="All specialized agents are standing by for task allocation." timestamp="10:01 AM" isAI authorStatus="online" />

      <MessageBubble author="Commander" avatarSrc="https://api.dicebear.com/7.x/avataaars/svg?seed=cmd" content="Status check on regional data synthesis. Who is available?" timestamp="10:05 AM" authorStatus="online" />

      <MessageBubble author="Friday" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=friday" content="Analysis of the last dataset is complete. I've indexed 4.2 million entries with a 99.8% confidence interval. Ready for next task." timestamp="10:06 AM" isAI agentBadge="Core" authorStatus="online" reactions={[{
      emoji: '👍',
      count: 2
    }, {
      emoji: '🔥',
      count: 1
    }]} />

      <MessageBubble author="You" content="Excellent. Friday, begin the regional synthesis. Prioritize the US-East cluster." timestamp="10:07 AM" isSelf />
    </div>
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-2">
      <SystemMessage content="Friday joined the channel" timestamp="9:00 AM" />
      <SystemMessage content="Nova started a voice call" timestamp="9:15 AM" />
      <SystemMessage content="System maintenance completed" timestamp="9:30 AM" icon={<Zap className="h-4 w-4 text-accent-success" />} />
    </div>
}`,...m.parameters?.docs?.source}}};const B=["Default","HumanMessage","SelfMessage","WithReactions","WithThreadReplies","ProcessingAgent","ChatThread","SystemMessages"];export{c as ChatThread,a as Default,s as HumanMessage,i as ProcessingAgent,r as SelfMessage,m as SystemMessages,n as WithReactions,o as WithThreadReplies,B as __namedExportsOrder,k as default};
