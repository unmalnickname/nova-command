import{j as e,c as i}from"./cn-B2basOrb.js";import{A as x}from"./Avatar-BvWmZ9tu.js";import{c as h}from"./createLucideIcon-bxHlAGR8.js";import{P as f}from"./plus-Ch_rs1I_.js";import{S as y}from"./settings-xfEvQ_k0.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";const S=[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z",key:"yt0hxn"}]],b=h("hexagon",S),c=({servers:n=[],activeServerId:o,onServerClick:l,onAddServer:m,onHomeClick:u,onSettingsClick:p,onUserClick:v,className:g})=>e.jsxs("nav",{className:i("w-[72px] flex flex-col items-center py-4 gap-4","bg-[#0b0e14] border-r border-border-subtle z-20 shrink-0",g),children:[e.jsx("div",{onClick:u,className:"size-12 rounded-xl bg-accent-primary flex items-center justify-center shadow-[0_0_15px_rgba(88,101,242,0.5)] cursor-pointer hover:bg-accent-primary/80 transition-colors",title:"Home",children:e.jsx(b,{className:"h-7 w-7 text-white"})}),e.jsx("div",{className:"w-8 h-[1px] bg-white/10 rounded-full"}),e.jsxs("div",{className:"flex flex-col gap-3",children:[n.map(r=>e.jsxs("div",{className:"relative group",children:[e.jsx("div",{className:i("absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-lg -ml-4 transition-all duration-200",o===r.id?"h-8 bg-white opacity-100":"h-3 bg-white opacity-0 group-hover:opacity-50 group-hover:h-5")}),e.jsx("div",{onClick:()=>l?.(r),className:i("size-12 transition-all duration-300 flex items-center justify-center cursor-pointer overflow-hidden",o===r.id?"rounded-xl bg-accent-primary":"rounded-full bg-nova-secondary hover:bg-accent-primary hover:rounded-xl"),children:r.icon?e.jsx("img",{src:r.icon,alt:r.name,className:"w-full h-full object-cover opacity-80 group-hover:opacity-100"}):e.jsx("span",{className:"font-bold text-sm text-text-muted group-hover:text-white",children:r.name.slice(0,2).toUpperCase()})})]},r.id)),e.jsx("div",{onClick:m,className:"size-12 rounded-full bg-nova-secondary hover:bg-accent-success/20 hover:text-accent-success transition-all duration-300 flex items-center justify-center cursor-pointer text-text-muted border border-dashed border-text-muted/30 hover:border-accent-success/50",children:e.jsx(f,{className:"h-5 w-5"})})]}),e.jsxs("div",{className:"mt-auto flex flex-col gap-4 items-center",children:[e.jsx("div",{onClick:p,className:"size-10 rounded-full bg-nova-secondary hover:bg-nova-input transition-colors flex items-center justify-center cursor-pointer text-text-muted hover:text-white",title:"Settings",children:e.jsx(y,{className:"h-5 w-5"})}),e.jsx(x,{src:"https://api.dicebear.com/7.x/avataaars/svg?seed=nova",alt:"User",size:"md",onClick:v,className:"cursor-pointer ring-2 ring-transparent hover:ring-accent-primary transition-all"})]})]});c.__docgenInfo={description:"",methods:[],displayName:"ServerRail",props:{servers:{required:!1,tsType:{name:"Array",elements:[{name:"Server"}],raw:"Server[]"},description:"",defaultValue:{value:"[]",computed:!1}},activeServerId:{required:!1,tsType:{name:"string"},description:""},onServerClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(server: Server) => void",signature:{arguments:[{type:{name:"Server"},name:"server"}],return:{name:"void"}}},description:""},onAddServer:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},onHomeClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},onSettingsClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},onUserClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},className:{required:!1,tsType:{name:"string"},description:""}}};const M={title:"Organisms/ServerRail",component:c,parameters:{layout:"fullscreen"},decorators:[n=>e.jsx("div",{style:{height:"700px",display:"flex"},children:e.jsx(n,{})})]},d=[{id:"1",name:"Alpha-7",isActive:!0},{id:"2",name:"Beta-2"},{id:"3",name:"Gamma-7"},{id:"4",name:"Delta-1"}],a={args:{servers:d,activeServerId:"1"}},s={args:{servers:[...d,{id:"5",name:"Epsilon"},{id:"6",name:"Zeta-9"},{id:"7",name:"Theta"}],activeServerId:"3"}},t={args:{servers:[{id:"1",name:"Main",isActive:!0}],activeServerId:"1"}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    servers: mockServers,
    activeServerId: '1'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    servers: [...mockServers, {
      id: '5',
      name: 'Epsilon'
    }, {
      id: '6',
      name: 'Zeta-9'
    }, {
      id: '7',
      name: 'Theta'
    }],
    activeServerId: '3'
  }
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    servers: [{
      id: '1',
      name: 'Main',
      isActive: true
    }],
    activeServerId: '1'
  }
}`,...t.parameters?.docs?.source}}};const E=["Default","ManyServers","SingleServer"];export{a as Default,s as ManyServers,t as SingleServer,E as __namedExportsOrder,M as default};
