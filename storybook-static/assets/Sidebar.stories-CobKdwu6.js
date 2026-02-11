import{j as e,c as M}from"./cn-B2basOrb.js";import{r}from"./iframe-BOPWtB8I.js";import{A as O}from"./Avatar-BvWmZ9tu.js";import{S as U}from"./Input-DF3wYr25.js";import{a as W,C as R,V as _}from"./ChannelItem-CFsRvFQ6.js";import{A as L}from"./AgentBadge-ecQHBmuC.js";import{M as z}from"./mic-DDEcfBCs.js";import{c as D}from"./createLucideIcon-bxHlAGR8.js";import{S as E}from"./settings-xfEvQ_k0.js";import"./preload-helper-PPVm8Dsz.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";import"./search-C8DXhTw9.js";import"./x-ERcmw9PN.js";import"./Badge-rM03HCIj.js";import"./volume-2-BqS7oBW0.js";import"./hash-CDMQ_8vb.js";import"./chevron-down-atK2gpCn.js";import"./loader-circle-DreQ49VD.js";import"./zap-CGQfLm5o.js";const F=[["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3",key:"1xhozi"}]],H=D("headphones",F),p=r.forwardRef(({className:l,workspaceName:f="Nova Command",workspaceIcon:b,channelGroups:u=[],agents:h=[],activeChannelId:C,inVoiceChannelId:N,user:s,showSearch:w=!0,onChannelClick:S,onAgentClick:j,onSettingsClick:k,...A},G)=>{const[I,V]=r.useState(u.reduce((a,t)=>({...a,[t.name]:!0}),{})),[g,x]=r.useState(""),T=a=>{V(t=>({...t,[a]:!t[a]}))},q=u.map(a=>({...a,channels:a.channels.filter(t=>t.name.toLowerCase().includes(g.toLowerCase()))}));return e.jsxs("div",{ref:G,className:M("flex flex-col h-full w-72 bg-nova-bg-secondary border-r border-border-subtle",l),...A,children:[e.jsxs("div",{className:"flex items-center gap-2 px-4 py-3 border-b border-border-subtle",children:[b||e.jsx("div",{className:"w-8 h-8 rounded bg-accent-primary flex items-center justify-center",children:e.jsx("span",{className:"text-white font-bold text-sm",children:"N"})}),e.jsx("span",{className:"font-semibold text-text-primary truncate",children:f})]}),w&&e.jsx("div",{className:"px-3 py-2",children:e.jsx(U,{placeholder:"Search...",value:g,onChange:a=>x(a.target.value),onClear:()=>x(""),className:"h-8 text-xs"})}),e.jsxs("div",{className:"flex-1 overflow-y-auto px-2 py-2",children:[q.map(a=>e.jsx(W,{name:a.name,expanded:I[a.name],onToggle:()=>T(a.name),children:a.channels.map(t=>e.jsxs(r.Fragment,{children:[e.jsx(R,{name:t.name,type:t.type,unreadCount:t.unreadCount,locked:t.locked,inVoice:t.id===N,variant:t.id===C?"active":"default",onClick:()=>S?.(t.id)}),t.type==="voice"&&t.participants?.map(n=>e.jsx(_,{name:n.name,avatarSrc:n.avatarSrc,speaking:n.speaking},n.id))]},t.id))},a.name)),h.length>0&&e.jsxs("div",{className:"mt-4 pt-4 border-t border-border-subtle",children:[e.jsx("div",{className:"px-1 py-1 text-xs font-semibold text-text-muted uppercase tracking-wide mb-2",children:"Active Agents"}),h.map(a=>e.jsx(L,{name:a.name,role:a.role,avatarSrc:a.avatarSrc,status:a.status,variant:"interactive",avatarSize:"sm",className:"w-full mb-1",onClick:()=>j?.(a.id)},a.id))]})]}),s&&e.jsxs("div",{className:"flex items-center gap-2 px-2 py-2 border-t border-border-subtle bg-nova-bg/50",children:[e.jsx(O,{src:s.avatarSrc,alt:s.name,fallback:s.name.slice(0,2),status:s.status,size:"sm"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"text-sm font-medium text-text-primary truncate",children:s.name}),s.tag&&e.jsx("div",{className:"text-xs text-text-muted truncate",children:s.tag})]}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{className:"p-1.5 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors",children:e.jsx(z,{className:"h-4 w-4"})}),e.jsx("button",{className:"p-1.5 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors",children:e.jsx(H,{className:"h-4 w-4"})}),e.jsx("button",{onClick:k,className:"p-1.5 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors",children:e.jsx(E,{className:"h-4 w-4"})})]})]})]})});p.displayName="Sidebar";p.__docgenInfo={description:"",methods:[],displayName:"Sidebar",props:{workspaceName:{required:!1,tsType:{name:"string"},description:"Workspace/server name",defaultValue:{value:"'Nova Command'",computed:!1}},workspaceIcon:{required:!1,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:"Workspace icon"},channelGroups:{required:!1,tsType:{name:"Array",elements:[{name:"ChannelGroup"}],raw:"ChannelGroup[]"},description:"Channel groups",defaultValue:{value:"[]",computed:!1}},agents:{required:!1,tsType:{name:"Array",elements:[{name:"Agent"}],raw:"Agent[]"},description:"Active agents",defaultValue:{value:"[]",computed:!1}},activeChannelId:{required:!1,tsType:{name:"string"},description:"Currently active channel ID"},inVoiceChannelId:{required:!1,tsType:{name:"string"},description:"Currently in voice channel ID"},user:{required:!1,tsType:{name:"SidebarUser"},description:"Current user info"},showSearch:{required:!1,tsType:{name:"boolean"},description:"Show search",defaultValue:{value:"true",computed:!1}},onChannelClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(channelId: string) => void",signature:{arguments:[{type:{name:"string"},name:"channelId"}],return:{name:"void"}}},description:"On channel click"},onAgentClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(agentId: string) => void",signature:{arguments:[{type:{name:"string"},name:"agentId"}],return:{name:"void"}}},description:"On agent click"},onSettingsClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On settings click"}}};const ue={title:"Organisms/Sidebar",component:p,tags:["autodocs"],parameters:{layout:"fullscreen"},decorators:[l=>e.jsx("div",{className:"h-screen",children:e.jsx(l,{})})]},v=[{name:"Operations",channels:[{id:"global-status",name:"global-status",type:"text"},{id:"deployment-logs",name:"deployment-logs",type:"text",unreadCount:12},{id:"incident-response",name:"incident-response",type:"text"}]},{name:"Research",channels:[{id:"model-training",name:"model-training",type:"text"},{id:"data-analysis",name:"data-analysis",type:"text"},{id:"paper-review",name:"paper-review",type:"text",locked:!0}]},{name:"Voice Channels",channels:[{id:"mission-briefing",name:"Mission Briefing",type:"voice",participants:[{id:"1",name:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",speaking:!0},{id:"2",name:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"}]},{id:"dev-sync",name:"Dev Sync",type:"voice"}]}],y=[{id:"1",name:"Friday",role:"Core",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"online"},{id:"2",name:"HAL 9000",role:"Logic",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=hal",status:"processing"},{id:"3",name:"Fritz",role:"Math",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=fritz",status:"idle"}],d={name:"Nexus_Lead",tag:"#8824",avatarSrc:"https://api.dicebear.com/7.x/avataaars/svg?seed=nexus",status:"online"},o={args:{workspaceName:"Nova Command",channelGroups:v,agents:y,user:d,activeChannelId:"global-status"}},i={args:{workspaceName:"Nova Command",channelGroups:v,agents:y,user:d,activeChannelId:"global-status",inVoiceChannelId:"mission-briefing"}},c={args:{workspaceName:"Nova Command",channelGroups:[{name:"Operations",channels:[{id:"global-status",name:"global-status",type:"text",unreadCount:5},{id:"deployment-logs",name:"deployment-logs",type:"text",unreadCount:23},{id:"alerts",name:"alerts",type:"text",unreadCount:2}]}],user:d}},m={args:{workspaceName:"Project Alpha",channelGroups:[{name:"General",channels:[{id:"general",name:"general",type:"text"},{id:"random",name:"random",type:"text"}]}],user:d,showSearch:!1}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    workspaceName: 'Nova Command',
    channelGroups: sampleChannelGroups,
    agents: sampleAgents,
    user: sampleUser,
    activeChannelId: 'global-status'
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    workspaceName: 'Nova Command',
    channelGroups: sampleChannelGroups,
    agents: sampleAgents,
    user: sampleUser,
    activeChannelId: 'global-status',
    inVoiceChannelId: 'mission-briefing'
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    workspaceName: 'Nova Command',
    channelGroups: [{
      name: 'Operations',
      channels: [{
        id: 'global-status',
        name: 'global-status',
        type: 'text' as const,
        unreadCount: 5
      }, {
        id: 'deployment-logs',
        name: 'deployment-logs',
        type: 'text' as const,
        unreadCount: 23
      }, {
        id: 'alerts',
        name: 'alerts',
        type: 'text' as const,
        unreadCount: 2
      }]
    }],
    user: sampleUser
  }
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    workspaceName: 'Project Alpha',
    channelGroups: [{
      name: 'General',
      channels: [{
        id: 'general',
        name: 'general',
        type: 'text' as const
      }, {
        id: 'random',
        name: 'random',
        type: 'text' as const
      }]
    }],
    user: sampleUser,
    showSearch: false
  }
}`,...m.parameters?.docs?.source}}};const he=["Default","WithActiveVoice","WithUnreadMessages","MinimalWithoutAgents"];export{o as Default,m as MinimalWithoutAgents,i as WithActiveVoice,c as WithUnreadMessages,he as __namedExportsOrder,ue as default};
