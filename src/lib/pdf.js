import { jsPDF } from 'jspdf'
import { fmtDate, money } from './utils'

// Génère la convention de stage tripartite en PDF
export function conventionPdf(c) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const green = [11, 110, 91]
  let y = 20
  doc.setFillColor(...green); doc.rect(0, 0, 210, 14, 'F')
  doc.setTextColor(255, 255, 255); doc.setFontSize(10); doc.text('StageLink · Convention de stage tripartite', 15, 9)
  doc.setTextColor(30, 41, 59)
  doc.setFontSize(20); doc.setFont('helvetica', 'bold'); doc.text('CONVENTION DE STAGE', 105, (y += 12), { align: 'center' })
  doc.setFontSize(10); doc.setFont('helvetica', 'normal')
  doc.text(`Référence : ${c.id.slice(0, 8).toUpperCase()} — générée le ${fmtDate(new Date())}`, 105, (y += 7), { align: 'center' })

  const section = (title) => { y += 11; doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(...green); doc.text(title, 15, y); doc.setTextColor(30, 41, 59); doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); y += 2 }
  const line = (label, value) => { y += 6.5; doc.setFont('helvetica', 'bold'); doc.text(label, 20, y); doc.setFont('helvetica', 'normal'); doc.text(String(value || '—'), 75, y) }

  section('Article 1 — Les parties')
  line("L'entreprise", c.company?.name)
  line('Contact', c.company?.contact_email)
  line("L'établissement", c.school?.name)
  line("L'étudiant(e)", c.student?.full_name)
  line('Filière / niveau', `${c.studentRow?.filiere || '—'} · ${c.studentRow?.niveau || '—'}`)
  section('Article 2 — Objet du stage')
  line('Intitulé', c.offer?.title)
  line('Lieu', c.place)
  line('Période', `du ${fmtDate(c.start_date)} au ${fmtDate(c.end_date)}`)
  line('Gratification', c.stipend ? `${money(c.stipend)} / mois` : 'Non rémunéré')
  section('Article 3 — Encadrement')
  line('Tuteur entreprise', c.company_tutor)
  line('Tuteur académique', c.academic_tutor)
  section('Article 4 — Engagements')
  y += 6
  const txt = "L'entreprise s'engage à confier au stagiaire des missions en lien avec sa formation et à l'encadrer. L'établissement assure le suivi pédagogique. Le stagiaire s'engage à respecter le règlement intérieur de l'entreprise et la confidentialité des informations portées à sa connaissance. La présente convention est régie par la législation de la République du Bénin."
  doc.splitTextToSize(txt, 175).forEach((l) => { doc.text(l, 20, y); y += 5.2 })
  section('Signatures électroniques')
  const sig = (x, who, at) => {
    doc.setDrawColor(220); doc.roundedRect(x, y + 4, 56, 28, 2, 2)
    doc.setFont('helvetica', 'bold'); doc.text(who, x + 4, y + 11)
    doc.setFont('helvetica', 'normal'); doc.setTextColor(at ? 22 : 180, at ? 163 : 120, at ? 74 : 40)
    doc.text(at ? `Signé le ${fmtDate(at)}` : 'En attente', x + 4, y + 19)
    doc.setTextColor(30, 41, 59)
  }
  sig(15, 'Entreprise', c.signed_company_at); sig(77, 'École (visa)', c.visa_school_at); sig(139, 'Étudiant(e)', c.signed_student_at)
  doc.setFontSize(8); doc.setTextColor(120); doc.text('Document généré par StageLink — signatures horodatées enregistrées sur la plateforme.', 105, 287, { align: 'center' })
  doc.save(`Convention_${(c.student?.full_name || 'stage').replace(/\s+/g, '_')}.pdf`)
}

export const CONV_SELECT = '*, offer:offers(id,title,city), company:companies(id,name,contact_email), school:schools(id,name), studentRow:students(id,filiere,niveau,profile:profiles(id,full_name,email,phone))'
export const normConv = (c) => ({ ...c, student: c.studentRow?.profile || null })
