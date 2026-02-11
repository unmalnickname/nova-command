import{j as e}from"./cn-B2basOrb.js";import{r as s}from"./iframe-BOPWtB8I.js";import{C as a,a as o,V as r}from"./ChannelItem-CFsRvFQ6.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";import"./Badge-rM03HCIj.js";import"./volume-2-BqS7oBW0.js";import"./createLucideIcon-bxHlAGR8.js";import"./hash-CDMQ_8vb.js";import"./chevron-down-atK2gpCn.js";const N={title:"Molecules/ChannelItem",component:a,tags:["autodocs"],argTypes:{type:{control:"select",options:["text","voice"]},variant:{control:"select",options:["default","active","muted"]}}},i={args:{name:"general-ops",type:"text"}},c={args:{name:"general-ops",type:"text",variant:"active"}},d={args:{name:"deployment-logs",type:"text",unreadCount:12}},p={args:{name:"paper-review",type:"text",locked:!0}},l={args:{name:"Mission Briefing",type:"voice"}},m={args:{name:"Mission Briefing",type:"voice",inVoice:!0,variant:"active"}},u={render:()=>{const[n,t]=s.useState("global-status"),[g,x]=s.useState(!0),[h,y]=s.useState(!0),[C,b]=s.useState(!1);return e.jsxs("div",{className:"w-60 bg-nova-bg-secondary p-2 rounded-lg",children:[e.jsxs(o,{name:"Operations",expanded:g,onToggle:()=>x(!g),children:[e.jsx(a,{name:"global-status",variant:n==="global-status"?"active":"default",onClick:()=>t("global-status")}),e.jsx(a,{name:"deployment-logs",unreadCount:12,variant:n==="deployment-logs"?"active":"default",onClick:()=>t("deployment-logs")}),e.jsx(a,{name:"incident-response",variant:n==="incident-response"?"active":"default",onClick:()=>t("incident-response")})]}),e.jsxs(o,{name:"Research",expanded:h,onToggle:()=>y(!h),children:[e.jsx(a,{name:"model-training",variant:n==="model-training"?"active":"default",onClick:()=>t("model-training")}),e.jsx(a,{name:"data-analysis",variant:n==="data-analysis"?"active":"default",onClick:()=>t("data-analysis")}),e.jsx(a,{name:"paper-review",locked:!0,variant:n==="paper-review"?"active":"default",onClick:()=>t("paper-review")})]}),e.jsxs(o,{name:"Support",expanded:C,onToggle:()=>b(!C),children:[e.jsx(a,{name:"help-desk"}),e.jsx(a,{name:"bug-reports",unreadCount:3})]}),e.jsx("div",{className:"mt-4 pt-4 border-t border-border-subtle",children:e.jsxs(o,{name:"Voice Channels",expanded:!0,children:[e.jsx(a,{name:"Mission Briefing",type:"voice"}),e.jsx(r,{name:"Nova",speaking:!0}),e.jsx(r,{name:"Friday"}),e.jsx(a,{name:"Dev Sync",type:"voice"})]})})]})}},v={render:()=>e.jsxs("div",{className:"w-60 bg-nova-bg-secondary p-2 rounded-lg",children:[e.jsx(a,{name:"Mission Briefing",type:"voice",inVoice:!0,variant:"active"}),e.jsx(r,{name:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",speaking:!0}),e.jsx(r,{name:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"}),e.jsx(r,{name:"Shuri",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",muted:!0})]})};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'general-ops',
    type: 'text'
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'general-ops',
    type: 'text',
    variant: 'active'
  }
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'deployment-logs',
    type: 'text',
    unreadCount: 12
  }
}`,...d.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'paper-review',
    type: 'text',
    locked: true
  }
}`,...p.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Mission Briefing',
    type: 'voice'
  }
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Mission Briefing',
    type: 'voice',
    inVoice: true,
    variant: 'active'
  }
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeChannel, setActiveChannel] = useState('global-status');
    const [opsExpanded, setOpsExpanded] = useState(true);
    const [researchExpanded, setResearchExpanded] = useState(true);
    const [supportExpanded, setSupportExpanded] = useState(false);
    return <div className="w-60 bg-nova-bg-secondary p-2 rounded-lg">
        <ChannelCategory name="Operations" expanded={opsExpanded} onToggle={() => setOpsExpanded(!opsExpanded)}>
          <ChannelItem name="global-status" variant={activeChannel === 'global-status' ? 'active' : 'default'} onClick={() => setActiveChannel('global-status')} />
          <ChannelItem name="deployment-logs" unreadCount={12} variant={activeChannel === 'deployment-logs' ? 'active' : 'default'} onClick={() => setActiveChannel('deployment-logs')} />
          <ChannelItem name="incident-response" variant={activeChannel === 'incident-response' ? 'active' : 'default'} onClick={() => setActiveChannel('incident-response')} />
        </ChannelCategory>

        <ChannelCategory name="Research" expanded={researchExpanded} onToggle={() => setResearchExpanded(!researchExpanded)}>
          <ChannelItem name="model-training" variant={activeChannel === 'model-training' ? 'active' : 'default'} onClick={() => setActiveChannel('model-training')} />
          <ChannelItem name="data-analysis" variant={activeChannel === 'data-analysis' ? 'active' : 'default'} onClick={() => setActiveChannel('data-analysis')} />
          <ChannelItem name="paper-review" locked variant={activeChannel === 'paper-review' ? 'active' : 'default'} onClick={() => setActiveChannel('paper-review')} />
        </ChannelCategory>

        <ChannelCategory name="Support" expanded={supportExpanded} onToggle={() => setSupportExpanded(!supportExpanded)}>
          <ChannelItem name="help-desk" />
          <ChannelItem name="bug-reports" unreadCount={3} />
        </ChannelCategory>

        <div className="mt-4 pt-4 border-t border-border-subtle">
          <ChannelCategory name="Voice Channels" expanded>
            <ChannelItem name="Mission Briefing" type="voice" />
            <VoiceParticipant name="Nova" speaking />
            <VoiceParticipant name="Friday" />
            <ChannelItem name="Dev Sync" type="voice" />
          </ChannelCategory>
        </div>
      </div>;
  }
}`,...u.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-60 bg-nova-bg-secondary p-2 rounded-lg">
      <ChannelItem name="Mission Briefing" type="voice" inVoice variant="active" />
      <VoiceParticipant name="Nova" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=nova" speaking />
      <VoiceParticipant name="Friday" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=friday" />
      <VoiceParticipant name="Shuri" avatarSrc="https://api.dicebear.com/7.x/bottts/svg?seed=shuri" muted />
    </div>
}`,...v.parameters?.docs?.source}}};const M=["TextChannel","TextChannelActive","TextChannelWithUnread","LockedChannel","VoiceChannel","VoiceChannelConnected","FullSidebar","VoiceWithParticipants"];export{u as FullSidebar,p as LockedChannel,i as TextChannel,c as TextChannelActive,d as TextChannelWithUnread,l as VoiceChannel,m as VoiceChannelConnected,v as VoiceWithParticipants,M as __namedExportsOrder,N as default};
