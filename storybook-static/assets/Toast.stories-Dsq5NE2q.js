import{j as e,c as h}from"./cn-B2basOrb.js";import{r as x}from"./iframe-BOPWtB8I.js";import{B as l}from"./Button-qO55PykB.js";import{c as T}from"./createLucideIcon-bxHlAGR8.js";import{T as N}from"./triangle-alert-B1hhJeGD.js";import{C as k}from"./circle-alert-CSuNM5Ux.js";import{X as A}from"./x-ERcmw9PN.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";const O=[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335",key:"yps3ct"}],["path",{d:"m9 11 3 3L22 4",key:"1pflzl"}]],S=T("circle-check-big",O);const I=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]],q=T("info",I),D={success:{icon:S,bg:"bg-accent-success/10",border:"border-accent-success/30",iconColor:"text-accent-success"},error:{icon:k,bg:"bg-accent-danger/10",border:"border-accent-danger/30",iconColor:"text-accent-danger"},warning:{icon:N,bg:"bg-accent-warning/10",border:"border-accent-warning/30",iconColor:"text-accent-warning"},info:{icon:q,bg:"bg-accent-primary/10",border:"border-accent-primary/30",iconColor:"text-accent-primary"}},n=({message:o,title:r,variant:t="info",isOpen:a,onClose:s,duration:i=5e3,actionLabel:c,onAction:y,className:w})=>{const d=D[t],C=d.icon;return x.useEffect(()=>{if(a&&i>0){const j=setTimeout(s,i);return()=>clearTimeout(j)}},[a,i,s]),a?e.jsxs("div",{role:"alert","aria-live":"polite",className:h("fixed bottom-4 right-4 z-50 flex items-start gap-3","w-full max-w-sm p-4 rounded-xl border shadow-lg","animate-in slide-in-from-bottom-2 fade-in duration-200",d.bg,d.border,"bg-nova-secondary",w),children:[e.jsx(C,{className:h("h-5 w-5 shrink-0 mt-0.5",d.iconColor)}),e.jsxs("div",{className:"flex-1 min-w-0",children:[r&&e.jsx("h4",{className:"font-medium text-white text-sm mb-0.5",children:r}),e.jsx("p",{className:"text-sm text-text-muted leading-relaxed",children:o}),c&&e.jsx(l,{variant:"ghost",size:"sm",className:"mt-2 h-7 px-2 text-xs",onClick:y,children:c})]}),e.jsx("button",{onClick:s,className:h("shrink-0 p-1 rounded-lg transition-colors","text-text-muted hover:text-white hover:bg-white/10"),"aria-label":"Close notification",children:e.jsx(A,{className:"h-4 w-4"})})]}):null},b=({toasts:o,onRemove:r,className:t})=>e.jsx("div",{className:h("fixed bottom-4 right-4 z-50 flex flex-col gap-2","pointer-events-none",t),children:o.map(a=>e.jsx("div",{className:"pointer-events-auto",children:e.jsx(n,{...a,isOpen:!0,onClose:()=>r(a.id)})},a.id))});n.__docgenInfo={description:"",methods:[],displayName:"Toast",props:{message:{required:!0,tsType:{name:"string"},description:"Toast message"},title:{required:!1,tsType:{name:"string"},description:"Toast title (optional)"},variant:{required:!1,tsType:{name:"union",raw:"'success' | 'error' | 'info' | 'warning'",elements:[{name:"literal",value:"'success'"},{name:"literal",value:"'error'"},{name:"literal",value:"'info'"},{name:"literal",value:"'warning'"}]},description:"Visual variant",defaultValue:{value:"'info'",computed:!1}},isOpen:{required:!0,tsType:{name:"boolean"},description:"Whether the toast is visible"},onClose:{required:!0,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"Callback when toast is closed"},duration:{required:!1,tsType:{name:"number"},description:"Auto close duration in ms (0 to disable)",defaultValue:{value:"5000",computed:!1}},actionLabel:{required:!1,tsType:{name:"string"},description:"Action button label"},onAction:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"Action button callback"},className:{required:!1,tsType:{name:"string"},description:"Additional className"}}};b.__docgenInfo={description:"",methods:[],displayName:"ToastContainer",props:{toasts:{required:!0,tsType:{name:"Array",elements:[{name:"ToastItem"}],raw:"ToastItem[]"},description:""},onRemove:{required:!0,tsType:{name:"signature",type:"function",raw:"(id: string) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""},className:{required:!1,tsType:{name:"string"},description:""}}};const H={title:"Atoms/Toast",component:n,parameters:{layout:"centered"},tags:["autodocs"],argTypes:{variant:{control:"select",options:["success","error","info","warning"]},duration:{control:{type:"number",min:0,max:3e4,step:1e3}}}},B=o=>{const[r,t]=x.useState(!1);return e.jsxs("div",{children:[e.jsx(l,{onClick:()=>t(!0),children:"Show Toast"}),e.jsx(n,{...o,isOpen:r,onClose:()=>t(!1)})]})},u={args:{message:"This is a toast notification",variant:"info",isOpen:!0,onClose:()=>{}}},m={args:{title:"Notification",message:"Your changes have been saved successfully.",variant:"success",isOpen:!0,onClose:()=>{}}},p={render:()=>e.jsxs("div",{className:"flex flex-col gap-4",children:[e.jsx(n,{variant:"success",title:"Success",message:"Operation completed successfully",isOpen:!0,onClose:()=>{},duration:0}),e.jsx(n,{variant:"error",title:"Error",message:"Something went wrong. Please try again.",isOpen:!0,onClose:()=>{},duration:0}),e.jsx(n,{variant:"warning",title:"Warning",message:"Please review your settings before continuing.",isOpen:!0,onClose:()=>{},duration:0}),e.jsx(n,{variant:"info",title:"Info",message:"New updates are available for your workspace.",isOpen:!0,onClose:()=>{},duration:0})]})},g={args:{title:"Deployment Ready",message:"Your application is ready to deploy.",variant:"success",actionLabel:"Deploy Now",onAction:()=>alert("Deploying..."),isOpen:!0,onClose:()=>{},duration:0}},f={render:()=>e.jsx(B,{message:"This toast will close in 3 seconds",duration:3e3})},v={render:()=>{const[o,r]=x.useState([]),t=s=>{const i=Math.random().toString(36).substring(7),c={success:"Operation completed successfully!",error:"An error occurred while processing.",info:"Here is some information for you.",warning:"Please be careful with this action."};r(y=>[...y,{id:i,variant:s,message:c[s]}])},a=s=>{r(i=>i.filter(c=>c.id!==s))};return e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"flex gap-2",children:[e.jsx(l,{variant:"success",onClick:()=>t("success"),children:"Success"}),e.jsx(l,{variant:"danger",onClick:()=>t("error"),children:"Error"}),e.jsx(l,{variant:"primary",onClick:()=>t("info"),children:"Info"}),e.jsx(l,{onClick:()=>t("warning"),children:"Warning"})]}),e.jsx(b,{toasts:o.map(s=>({...s,title:s.variant.charAt(0).toUpperCase()+s.variant.slice(1)})),onRemove:a})]})}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    message: 'This is a toast notification',
    variant: 'info',
    isOpen: true,
    onClose: () => {}
  }
}`,...u.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Notification',
    message: 'Your changes have been saved successfully.',
    variant: 'success',
    isOpen: true,
    onClose: () => {}
  }
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-4">
      <Toast variant="success" title="Success" message="Operation completed successfully" isOpen={true} onClose={() => {}} duration={0} />
      <Toast variant="error" title="Error" message="Something went wrong. Please try again." isOpen={true} onClose={() => {}} duration={0} />
      <Toast variant="warning" title="Warning" message="Please review your settings before continuing." isOpen={true} onClose={() => {}} duration={0} />
      <Toast variant="info" title="Info" message="New updates are available for your workspace." isOpen={true} onClose={() => {}} duration={0} />
    </div>
}`,...p.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Deployment Ready',
    message: 'Your application is ready to deploy.',
    variant: 'success',
    actionLabel: 'Deploy Now',
    onAction: () => alert('Deploying...'),
    isOpen: true,
    onClose: () => {},
    duration: 0
  }
}`,...g.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => <ToastDemo message="This toast will close in 3 seconds" duration={3000} />
}`,...f.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [toasts, setToasts] = useState<Array<{
      id: string;
      variant: 'success' | 'error' | 'info' | 'warning';
      message: string;
    }>>([]);
    const addToast = (variant: 'success' | 'error' | 'info' | 'warning') => {
      const id = Math.random().toString(36).substring(7);
      const messages = {
        success: 'Operation completed successfully!',
        error: 'An error occurred while processing.',
        info: 'Here is some information for you.',
        warning: 'Please be careful with this action.'
      };
      setToasts(prev => [...prev, {
        id,
        variant,
        message: messages[variant]
      }]);
    };
    const removeToast = (id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id));
    };
    return <div className="space-y-4">
        <div className="flex gap-2">
          <Button variant="success" onClick={() => addToast('success')}>Success</Button>
          <Button variant="danger" onClick={() => addToast('error')}>Error</Button>
          <Button variant="primary" onClick={() => addToast('info')}>Info</Button>
          <Button onClick={() => addToast('warning')}>Warning</Button>
        </div>
        <ToastContainer toasts={toasts.map(t => ({
        ...t,
        title: t.variant.charAt(0).toUpperCase() + t.variant.slice(1)
      }))} onRemove={removeToast} />
      </div>;
  }
}`,...v.parameters?.docs?.source}}};const U=["Default","WithTitle","Variants","WithAction","AutoClose","InteractiveDemo"];export{f as AutoClose,u as Default,v as InteractiveDemo,p as Variants,g as WithAction,m as WithTitle,U as __namedExportsOrder,H as default};
