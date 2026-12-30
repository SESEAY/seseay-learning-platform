import { usePlatform } from "../context/PlatformContext.jsx";
import { assetUrl } from "../lib/api.js";
import Logo from "./Logo.jsx";

export default function BrandPanel({ splitLogin = false }) {
  const { platform } = usePlatform();
  const { login } = platform.branding;
  return <aside className="relative hidden min-w-0 items-center overflow-hidden bg-primary p-8 text-inverse lg:flex xl:p-12">
    {login.imageUrl && <><img src={assetUrl(login.imageUrl)} alt="" className="absolute inset-0 size-full object-cover" /><span className="absolute inset-0 bg-primary/85" /></>}
    <div className={`relative mx-auto w-full ${splitLogin ? "max-w-sm" : "max-w-xl"}`}>
      <Logo inverse />
      <div className={splitLogin ? "mt-7 border-t border-inverse/25 pt-6" : "mt-7"}>
        <h2 className={`font-display text-3xl font-bold ${splitLogin ? "leading-tight" : "xl:text-4xl"}`}>{login.title}</h2>
        <p className={splitLogin ? "mt-3 text-sm leading-7 text-inverse/80" : "mt-5 text-lg leading-8 text-inverse/80"}>{login.description}</p>
      </div>
    </div>
  </aside>;
}
