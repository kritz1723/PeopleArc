import './globals.css'
export const metadata = {title:"PeopleArc HR", description:"Hiring, workforce management, attendance and payroll",icons:{icon:"/favicon.svg"}}
export default function Layout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>
}
