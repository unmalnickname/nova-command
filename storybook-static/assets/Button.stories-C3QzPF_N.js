import{j as r}from"./cn-B2basOrb.js";import{B as a}from"./Button-qO55PykB.js";import{P as g}from"./plus-Ch_rs1I_.js";import{R as h}from"./rocket-C6iWIyFQ.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";import"./createLucideIcon-bxHlAGR8.js";const L={title:"Atoms/Button",component:a,tags:["autodocs"],argTypes:{variant:{control:"select",options:["primary","secondary","ghost","danger","success","outline","link"]},size:{control:"select",options:["sm","md","lg","xl","icon","icon-sm","icon-lg"]},loading:{control:"boolean"},disabled:{control:"boolean"}}},e={args:{children:"Launch Mission",variant:"primary"}},s={args:{children:"Configure",variant:"secondary"}},n={args:{children:"Cancel",variant:"ghost"}},t={args:{children:"Force Stop",variant:"danger"}},o={args:{children:"Mark as Done",variant:"success"}},i={args:{children:"View Details",variant:"outline"}},c={args:{children:r.jsxs(r.Fragment,{children:[r.jsx(h,{className:"h-4 w-4"}),"Deploy Agent"]}),variant:"primary"}},l={args:{children:r.jsx(g,{className:"h-4 w-4"}),variant:"primary",size:"icon"}},d={args:{loading:!0,variant:"primary"}},m={args:{children:"Unavailable",disabled:!0,variant:"primary"}},u={render:()=>r.jsxs("div",{className:"flex flex-wrap gap-4",children:[r.jsx(a,{variant:"primary",children:"Primary"}),r.jsx(a,{variant:"secondary",children:"Secondary"}),r.jsx(a,{variant:"ghost",children:"Ghost"}),r.jsx(a,{variant:"danger",children:"Danger"}),r.jsx(a,{variant:"success",children:"Success"}),r.jsx(a,{variant:"outline",children:"Outline"}),r.jsx(a,{variant:"link",children:"Link"})]})},p={render:()=>r.jsxs("div",{className:"flex items-center gap-4",children:[r.jsx(a,{size:"sm",children:"Small"}),r.jsx(a,{size:"md",children:"Medium"}),r.jsx(a,{size:"lg",children:"Large"}),r.jsx(a,{size:"xl",children:"Extra Large"})]})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Launch Mission',
    variant: 'primary'
  }
}`,...e.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Configure',
    variant: 'secondary'
  }
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Cancel',
    variant: 'ghost'
  }
}`,...n.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Force Stop',
    variant: 'danger'
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Mark as Done',
    variant: 'success'
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'View Details',
    variant: 'outline'
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    children: <>
        <Rocket className="h-4 w-4" />
        Deploy Agent
      </>,
    variant: 'primary'
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    children: <Plus className="h-4 w-4" />,
    variant: 'primary',
    size: 'icon'
  }
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    variant: 'primary'
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Unavailable',
    disabled: true,
    variant: 'primary'
  }
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="success">Success</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="link">Link</Button>
    </div>
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl">Extra Large</Button>
    </div>
}`,...p.parameters?.docs?.source}}};const b=["Primary","Secondary","Ghost","Danger","Success","Outline","WithIcon","IconOnly","Loading","Disabled","AllVariants","AllSizes"];export{p as AllSizes,u as AllVariants,t as Danger,m as Disabled,n as Ghost,l as IconOnly,d as Loading,i as Outline,e as Primary,s as Secondary,o as Success,c as WithIcon,b as __namedExportsOrder,L as default};
