import SurveyForm from '@/components/SurveyForm'
export default function SurveyPage({ params }: { params: { token: string } }) { return <main className="min-h-screen bg-slate-950 px-5 py-20"><SurveyForm token={params.token} /></main> }
