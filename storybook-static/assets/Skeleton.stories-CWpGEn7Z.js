import{j as e}from"./cn-B2basOrb.js";import{S as o,A as c,a as s,C as m,T as l}from"./Skeleton-CRILS9HF.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";const h={title:"Atoms/Skeleton",component:o,parameters:{layout:"padded",backgrounds:{default:"dark",values:[{name:"dark",value:"#18191c"}]}},tags:["autodocs"]},a={args:{width:200,height:20,variant:"text",animate:!0}},t={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-text-muted text-sm mb-2",children:"Text"}),e.jsx(o,{variant:"text",width:200,height:16})]}),e.jsxs("div",{children:[e.jsx("p",{className:"text-text-muted text-sm mb-2",children:"Circular"}),e.jsx(o,{variant:"circular",width:48,height:48})]}),e.jsxs("div",{children:[e.jsx("p",{className:"text-text-muted text-sm mb-2",children:"Rounded"}),e.jsx(o,{variant:"rounded",width:200,height:100})]})]})},r={render:()=>e.jsxs("div",{className:"space-y-6 max-w-md",children:[e.jsx(l,{lines:2}),e.jsx(l,{lines:4,lastLineWidth:"40%"})]})},n={render:()=>e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(s,{size:"xs"}),e.jsx(s,{size:"sm"}),e.jsx(s,{size:"md"}),e.jsx(s,{size:"lg"}),e.jsx(s,{size:"xl"})]})},d={render:()=>e.jsxs("div",{className:"space-y-4 max-w-md",children:[e.jsx(m,{}),e.jsx(m,{showActions:!0}),e.jsx(m,{showAvatar:!1,lines:3})]})},i={render:()=>e.jsxs("div",{className:"space-y-3 max-w-sm",children:[e.jsx(c,{}),e.jsx(c,{}),e.jsx(c,{})]})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    width: 200,
    height: 20,
    variant: 'text',
    animate: true
  }
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <div><p className="text-text-muted text-sm mb-2">Text</p><Skeleton variant="text" width={200} height={16} /></div>
      <div><p className="text-text-muted text-sm mb-2">Circular</p><Skeleton variant="circular" width={48} height={48} /></div>
      <div><p className="text-text-muted text-sm mb-2">Rounded</p><Skeleton variant="rounded" width={200} height={100} /></div>
    </div>
}`,...t.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-6 max-w-md">
      <TextSkeleton lines={2} />
      <TextSkeleton lines={4} lastLineWidth="40%" />
    </div>
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-4">
      <AvatarSkeleton size="xs" />
      <AvatarSkeleton size="sm" />
      <AvatarSkeleton size="md" />
      <AvatarSkeleton size="lg" />
      <AvatarSkeleton size="xl" />
    </div>
}`,...n.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4 max-w-md">
      <CardSkeleton />
      <CardSkeleton showActions />
      <CardSkeleton showAvatar={false} lines={3} />
    </div>
}`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-3 max-w-sm">
      <AgentCardSkeleton />
      <AgentCardSkeleton />
      <AgentCardSkeleton />
    </div>
}`,...i.parameters?.docs?.source}}};const j=["Default","Variants","TextLines","Avatars","Cards","AgentCards"];export{i as AgentCards,n as Avatars,d as Cards,a as Default,r as TextLines,t as Variants,j as __namedExportsOrder,h as default};
