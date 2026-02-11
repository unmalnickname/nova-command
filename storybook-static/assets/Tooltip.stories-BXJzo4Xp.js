import{j as e,c as R}from"./cn-B2basOrb.js";import{r as n}from"./iframe-BOPWtB8I.js";import{B as o}from"./Button-qO55PykB.js";import{S as F}from"./settings-xfEvQ_k0.js";import{C as q}from"./circle-question-mark-zcZIfv2f.js";import{B as I}from"./bell-Bhbv0CvN.js";import{U as L}from"./user-BqCbtOJv.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";import"./createLucideIcon-bxHlAGR8.js";const W={top:"bottom-full left-1/2 -translate-x-1/2 mb-2",bottom:"top-full left-1/2 -translate-x-1/2 mt-2",left:"right-full top-1/2 -translate-y-1/2 mr-2",right:"left-full top-1/2 -translate-y-1/2 ml-2"},D={top:"top-full left-1/2 -translate-x-1/2 border-t-nova-bg border-x-transparent border-b-transparent",bottom:"bottom-full left-1/2 -translate-x-1/2 border-b-nova-bg border-x-transparent border-t-transparent",left:"left-full top-1/2 -translate-y-1/2 border-l-nova-bg border-y-transparent border-r-transparent",right:"right-full top-1/2 -translate-y-1/2 border-r-nova-bg border-y-transparent border-l-transparent"};function t({content:r,children:s,position:d="top",delay:u=200,disabled:p=!1,className:N,maxWidth:B=200}){const[E,w]=n.useState(!1),i=n.useRef(null),l=n.useRef(s.props);n.useEffect(()=>{l.current=s.props},[s.props]);const m=n.useCallback(()=>{p||(i.current=setTimeout(()=>w(!0),u))},[u,p]),h=n.useCallback(()=>{i.current&&(clearTimeout(i.current),i.current=null),w(!1)},[]);n.useEffect(()=>()=>{i.current&&clearTimeout(i.current)},[]);const M=n.useCallback(a=>{m(),setTimeout(()=>l.current.onMouseEnter?.(a),0)},[m]),S=n.useCallback(a=>{h(),setTimeout(()=>l.current.onMouseLeave?.(a),0)},[h]),k=n.useCallback(a=>{m(),setTimeout(()=>l.current.onFocus?.(a),0)},[m]),C=n.useCallback(a=>{h(),setTimeout(()=>l.current.onBlur?.(a),0)},[h]);return e.jsxs("div",{className:"relative inline-flex",children:[e.jsx("div",{className:"inline-flex",onMouseEnter:M,onMouseLeave:S,onFocus:k,onBlur:C,children:s}),E&&r&&e.jsxs("div",{role:"tooltip",className:R("absolute z-[var(--z-tooltip)] px-2 py-1.5","bg-nova-bg text-text-primary text-xs font-medium","rounded-md shadow-lg border border-border-subtle","whitespace-normal break-words","animate-scale-in pointer-events-none",W[d],N),style:{maxWidth:B},children:[r,e.jsx("span",{className:R("absolute w-0 h-0 border-4",D[d])})]})]})}function c({icon:r,label:s,onClick:d,content:u,...p}){return e.jsx(t,{content:u||s,...p,children:e.jsx("button",{type:"button",onClick:d,className:"p-1.5 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors","aria-label":s,children:r})})}t.__docgenInfo={description:"",methods:[],displayName:"Tooltip",props:{content:{required:!0,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:"Content to show in the tooltip"},children:{required:!0,tsType:{name:"ReactReactElement",raw:`React.ReactElement<{
  onMouseEnter?: (e: React.MouseEvent) => void
  onMouseLeave?: (e: React.MouseEvent) => void
  onFocus?: (e: React.FocusEvent) => void
  onBlur?: (e: React.FocusEvent) => void
}>`,elements:[{name:"signature",type:"object",raw:`{
  onMouseEnter?: (e: React.MouseEvent) => void
  onMouseLeave?: (e: React.MouseEvent) => void
  onFocus?: (e: React.FocusEvent) => void
  onBlur?: (e: React.FocusEvent) => void
}`,signature:{properties:[{key:"onMouseEnter",value:{name:"signature",type:"function",raw:"(e: React.MouseEvent) => void",signature:{arguments:[{type:{name:"ReactMouseEvent",raw:"React.MouseEvent"},name:"e"}],return:{name:"void"}},required:!1}},{key:"onMouseLeave",value:{name:"signature",type:"function",raw:"(e: React.MouseEvent) => void",signature:{arguments:[{type:{name:"ReactMouseEvent",raw:"React.MouseEvent"},name:"e"}],return:{name:"void"}},required:!1}},{key:"onFocus",value:{name:"signature",type:"function",raw:"(e: React.FocusEvent) => void",signature:{arguments:[{type:{name:"ReactFocusEvent",raw:"React.FocusEvent"},name:"e"}],return:{name:"void"}},required:!1}},{key:"onBlur",value:{name:"signature",type:"function",raw:"(e: React.FocusEvent) => void",signature:{arguments:[{type:{name:"ReactFocusEvent",raw:"React.FocusEvent"},name:"e"}],return:{name:"void"}},required:!1}}]}}]},description:"Element that triggers the tooltip"},position:{required:!1,tsType:{name:"union",raw:"'top' | 'bottom' | 'left' | 'right'",elements:[{name:"literal",value:"'top'"},{name:"literal",value:"'bottom'"},{name:"literal",value:"'left'"},{name:"literal",value:"'right'"}]},description:"Position of the tooltip relative to the trigger",defaultValue:{value:"'top'",computed:!1}},delay:{required:!1,tsType:{name:"number"},description:"Delay before showing tooltip (ms)",defaultValue:{value:"200",computed:!1}},disabled:{required:!1,tsType:{name:"boolean"},description:"Whether tooltip is disabled",defaultValue:{value:"false",computed:!1}},className:{required:!1,tsType:{name:"string"},description:"Additional class for the tooltip"},maxWidth:{required:!1,tsType:{name:"number"},description:"Max width of tooltip",defaultValue:{value:"200",computed:!1}}}};c.__docgenInfo={description:"",methods:[],displayName:"IconTooltip",props:{icon:{required:!0,tsType:{name:"ReactReactElement",raw:"React.ReactElement"},description:"Icon element"},label:{required:!0,tsType:{name:"string"},description:"Label for accessibility"},content:{required:!1,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:"Tooltip content (defaults to label)"},onClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"onClick handler"}},composes:["Omit"]};const J={title:"Atoms/Tooltip",component:t,parameters:{layout:"centered"},tags:["autodocs"],argTypes:{position:{control:"select",options:["top","bottom","left","right"]},delay:{control:{type:"number",min:0,max:1e3,step:100}},maxWidth:{control:{type:"number",min:100,max:400,step:50}}}},v={args:{content:"This is a tooltip",position:"top",delay:200},render:r=>e.jsx(t,{...r,children:e.jsx(o,{children:"Hover me"})})},f={render:()=>e.jsxs("div",{className:"flex items-center justify-center gap-8 p-16",children:[e.jsx(t,{content:"Top tooltip",position:"top",children:e.jsx(o,{variant:"secondary",children:"Top"})}),e.jsx(t,{content:"Bottom tooltip",position:"bottom",children:e.jsx(o,{variant:"secondary",children:"Bottom"})}),e.jsx(t,{content:"Left tooltip",position:"left",children:e.jsx(o,{variant:"secondary",children:"Left"})}),e.jsx(t,{content:"Right tooltip",position:"right",children:e.jsx(o,{variant:"secondary",children:"Right"})})]})},x={render:()=>e.jsx(t,{content:"This is a longer tooltip that demonstrates how text wrapping works when the content exceeds the maximum width.",maxWidth:200,children:e.jsx(o,{children:"Hover for details"})})},g={render:()=>e.jsxs("div",{className:"flex gap-4",children:[e.jsx(t,{content:"No delay",delay:0,children:e.jsx(o,{variant:"ghost",children:"Instant"})}),e.jsx(t,{content:"200ms delay",delay:200,children:e.jsx(o,{variant:"ghost",children:"Normal"})}),e.jsx(t,{content:"500ms delay",delay:500,children:e.jsx(o,{variant:"ghost",children:"Slow"})})]})},b={render:()=>e.jsx(t,{content:"You won't see this",disabled:!0,children:e.jsx(o,{children:"Tooltip disabled"})})},y={render:()=>e.jsxs("div",{className:"flex items-center gap-2 p-4 bg-nova-bg-secondary rounded-lg",children:[e.jsx(c,{icon:e.jsx(F,{className:"w-5 h-5"}),label:"Settings",onClick:()=>console.log("Settings clicked")}),e.jsx(c,{icon:e.jsx(q,{className:"w-5 h-5"}),label:"Help",content:"Get help with Nova Command"}),e.jsx(c,{icon:e.jsx(I,{className:"w-5 h-5"}),label:"Notifications",position:"bottom"}),e.jsx(c,{icon:e.jsx(L,{className:"w-5 h-5"}),label:"Profile",position:"bottom"})]})},T={render:()=>e.jsx(t,{content:e.jsxs("div",{className:"space-y-1",children:[e.jsx("div",{className:"font-semibold",children:"Agent Status"}),e.jsx("div",{className:"text-text-muted",children:"Online since 2h ago"}),e.jsxs("div",{className:"flex items-center gap-1 text-accent-success",children:[e.jsx("span",{className:"w-2 h-2 rounded-full bg-accent-success"}),"Active"]})]}),maxWidth:180,children:e.jsx(o,{children:"Rich tooltip"})})},j={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsx("p",{className:"text-text-muted text-sm",children:"Tab to focus and see tooltip"}),e.jsx(t,{content:"This appears on focus too!",children:e.jsx(o,{children:"Focus me"})})]})};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'This is a tooltip',
    position: 'top',
    delay: 200
  },
  render: args => <Tooltip {...args}>
      <Button>Hover me</Button>
    </Tooltip>
}`,...v.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center justify-center gap-8 p-16">
      <Tooltip content="Top tooltip" position="top">
        <Button variant="secondary">Top</Button>
      </Tooltip>
      <Tooltip content="Bottom tooltip" position="bottom">
        <Button variant="secondary">Bottom</Button>
      </Tooltip>
      <Tooltip content="Left tooltip" position="left">
        <Button variant="secondary">Left</Button>
      </Tooltip>
      <Tooltip content="Right tooltip" position="right">
        <Button variant="secondary">Right</Button>
      </Tooltip>
    </div>
}`,...f.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => <Tooltip content="This is a longer tooltip that demonstrates how text wrapping works when the content exceeds the maximum width." maxWidth={200}>
      <Button>Hover for details</Button>
    </Tooltip>
}`,...x.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex gap-4">
      <Tooltip content="No delay" delay={0}>
        <Button variant="ghost">Instant</Button>
      </Tooltip>
      <Tooltip content="200ms delay" delay={200}>
        <Button variant="ghost">Normal</Button>
      </Tooltip>
      <Tooltip content="500ms delay" delay={500}>
        <Button variant="ghost">Slow</Button>
      </Tooltip>
    </div>
}`,...g.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => <Tooltip content="You won't see this" disabled>
      <Button>Tooltip disabled</Button>
    </Tooltip>
}`,...b.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-2 p-4 bg-nova-bg-secondary rounded-lg">
      <IconTooltip icon={<Settings className="w-5 h-5" />} label="Settings" onClick={() => console.log('Settings clicked')} />
      <IconTooltip icon={<HelpCircle className="w-5 h-5" />} label="Help" content="Get help with Nova Command" />
      <IconTooltip icon={<Bell className="w-5 h-5" />} label="Notifications" position="bottom" />
      <IconTooltip icon={<User className="w-5 h-5" />} label="Profile" position="bottom" />
    </div>
}`,...y.parameters?.docs?.source}}};T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => <Tooltip content={<div className="space-y-1">
          <div className="font-semibold">Agent Status</div>
          <div className="text-text-muted">Online since 2h ago</div>
          <div className="flex items-center gap-1 text-accent-success">
            <span className="w-2 h-2 rounded-full bg-accent-success" />
            Active
          </div>
        </div>} maxWidth={180}>
      <Button>Rich tooltip</Button>
    </Tooltip>
}`,...T.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <p className="text-text-muted text-sm">Tab to focus and see tooltip</p>
      <Tooltip content="This appears on focus too!">
        <Button>Focus me</Button>
      </Tooltip>
    </div>
}`,...j.parameters?.docs?.source}}};const K=["Default","Positions","LongContent","WithDelay","Disabled","IconTooltips","WithRichContent","OnFocus"];export{v as Default,b as Disabled,y as IconTooltips,x as LongContent,j as OnFocus,f as Positions,g as WithDelay,T as WithRichContent,K as __namedExportsOrder,J as default};
