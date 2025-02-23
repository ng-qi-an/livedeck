export default function Icon({icon, variant="rounded", filled, thin, thinner, white=false, className}:{icon: string, variant?: string, filled?: boolean, white?: boolean, thin?: boolean, thinner?:boolean, className?: string}){
    return <span className={`${filled ? 'filled' : ""} ${thin ? 'thin' : ""} ${thinner ? "thinner" : ""} material-symbols-${variant} ${className}`}>
        {icon}
    </span>
}