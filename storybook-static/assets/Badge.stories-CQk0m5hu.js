import{j as e}from"./cn-B2basOrb.js";import{B as a,C as n,P as s,S as r}from"./Badge-rM03HCIj.js";import{B}from"./bot-Cn_txRPx.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";import"./createLucideIcon-bxHlAGR8.js";const z={title:"Atoms/Badge",component:a,tags:["autodocs"],argTypes:{variant:{control:"select",options:["default","primary","success","danger","warning","info","ghost"]},size:{control:"select",options:["sm","md","lg"]}}},t={args:{children:"Badge",variant:"default"}},i={args:{children:"AI Agent",variant:"primary"}},o={args:{children:"Online",variant:"success"}},c={args:{children:"Blocked",variant:"danger"}},d={args:{children:"Pending",variant:"warning"}},m={args:{children:"Processing",variant:"info"}},l={args:{children:"Core",variant:"primary",icon:e.jsx(B,{className:"h-3 w-3"})}},g={render:()=>e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(a,{variant:"default",children:"Default"}),e.jsx(a,{variant:"primary",children:"Primary"}),e.jsx(a,{variant:"success",children:"Success"}),e.jsx(a,{variant:"danger",children:"Danger"}),e.jsx(a,{variant:"warning",children:"Warning"}),e.jsx(a,{variant:"info",children:"Info"}),e.jsx(a,{variant:"ghost",children:"Ghost"})]})},p={render:()=>e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(a,{size:"sm",children:"Small"}),e.jsx(a,{size:"md",children:"Medium"}),e.jsx(a,{size:"lg",children:"Large"})]})},u={render:()=>e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(r,{status:"backlog"}),e.jsx(r,{status:"in-progress"}),e.jsx(r,{status:"ai-processing"}),e.jsx(r,{status:"review"}),e.jsx(r,{status:"completed"}),e.jsx(r,{status:"blocked"})]})},x={render:()=>e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(s,{priority:"low"}),e.jsx(s,{priority:"medium"}),e.jsx(s,{priority:"high"}),e.jsx(s,{priority:"critical"})]})},v={render:()=>e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(n,{count:3}),e.jsx(n,{count:12}),e.jsx(n,{count:99}),e.jsx(n,{count:150,max:99})]})},h={render:()=>e.jsxs("div",{className:"bg-nova-card p-4 rounded-lg border border-border-subtle w-72",children:[e.jsxs("div",{className:"flex items-center gap-2 mb-2",children:[e.jsx(a,{variant:"primary",size:"sm",icon:e.jsx(B,{className:"h-3 w-3"}),children:"AI Task"}),e.jsx(s,{priority:"high",size:"sm"})]}),e.jsx("h3",{className:"text-text-primary font-medium mb-1",children:"Optimize Neural Engine"}),e.jsx("p",{className:"text-text-muted text-sm mb-3",children:"Refactor spatial mapping module"}),e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx(r,{status:"ai-processing",size:"sm"}),e.jsx("span",{className:"text-xs text-text-muted",children:"48% complete"})]})]})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Badge',
    variant: 'default'
  }
}`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'AI Agent',
    variant: 'primary'
  }
}`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Online',
    variant: 'success'
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Blocked',
    variant: 'danger'
  }
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Pending',
    variant: 'warning'
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Processing',
    variant: 'info'
  }
}`,...m.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Core',
    variant: 'primary',
    icon: <Bot className="h-3 w-3" />
  }
}`,...l.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-2">
      <Badge variant="default">Default</Badge>
      <Badge variant="primary">Primary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="danger">Danger</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="ghost">Ghost</Badge>
    </div>
}`,...g.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-2">
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </div>
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-2">
      <StatusBadge status="backlog" />
      <StatusBadge status="in-progress" />
      <StatusBadge status="ai-processing" />
      <StatusBadge status="review" />
      <StatusBadge status="completed" />
      <StatusBadge status="blocked" />
    </div>
}`,...u.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-2">
      <PriorityBadge priority="low" />
      <PriorityBadge priority="medium" />
      <PriorityBadge priority="high" />
      <PriorityBadge priority="critical" />
    </div>
}`,...x.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-4">
      <CountBadge count={3} />
      <CountBadge count={12} />
      <CountBadge count={99} />
      <CountBadge count={150} max={99} />
    </div>
}`,...v.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <div className="bg-nova-card p-4 rounded-lg border border-border-subtle w-72">
      <div className="flex items-center gap-2 mb-2">
        <Badge variant="primary" size="sm" icon={<Bot className="h-3 w-3" />}>
          AI Task
        </Badge>
        <PriorityBadge priority="high" size="sm" />
      </div>
      <h3 className="text-text-primary font-medium mb-1">Optimize Neural Engine</h3>
      <p className="text-text-muted text-sm mb-3">Refactor spatial mapping module</p>
      <div className="flex items-center justify-between">
        <StatusBadge status="ai-processing" size="sm" />
        <span className="text-xs text-text-muted">48% complete</span>
      </div>
    </div>
}`,...h.parameters?.docs?.source}}};const P=["Default","Primary","Success","Danger","Warning","Info","WithIcon","AllVariants","AllSizes","StatusBadges","PriorityBadges","CountBadges","TaskCardExample"];export{p as AllSizes,g as AllVariants,v as CountBadges,c as Danger,t as Default,m as Info,i as Primary,x as PriorityBadges,u as StatusBadges,o as Success,h as TaskCardExample,d as Warning,l as WithIcon,P as __namedExportsOrder,z as default};
