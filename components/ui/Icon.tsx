export default function Icon({icon, variant="rounded", filled, thin, white=false, className}:{icon: string, variant?: string, filled?: boolean, white?: boolean, thin?: boolean, className?: string}){
    return <span className={`${filled ? 'filled' : ""} ${thin ? 'thin' : ""} material-symbols-${variant} ${className}`}>
        {icon}
    </span>
}