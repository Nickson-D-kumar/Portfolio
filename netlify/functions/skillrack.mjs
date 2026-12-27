export const config = {path:'/api/skillrack'}
const profile='https://www.skillrack.com/faces/resume.xhtml?id=493309&key=f461def1fa02ed953d50b19ba1a8d709748f750d'

export default async function skillrack(){
  const unavailable=reason=>Response.json({available:false,reason},{headers:{'Cache-Control':'no-store','Netlify-CDN-Cache-Control':'public, s-maxage=45'}})
  try{
    const response=await fetch(profile,{
      headers:{Accept:'text/html','User-Agent':'NicksonPortfolio/1.0 (+https://nicksondkumar.netlify.app/)'},
      signal:AbortSignal.timeout(8000)
    })
    if(!response.ok)return unavailable(response.status)
    const html=await response.text()
    // Read the value paired with this label, never a nearby rank or medal.
    const match=html.match(/<div\s+class=["']value["']>\s*(?:<i\b[^>]*>\s*<\/i>)?\s*(\d+|\d{1,3}(?:,\d{3})+)\s*<\/div>\s*<div\s+class=["']label["']>\s*PROGRAMS\s+SOLVED\s*<\/div>/i)
    if(!match)return unavailable('format')
    const solved=Number(match[1].replaceAll(',',''))
    if(!Number.isSafeInteger(solved))return unavailable()
    return Response.json({solved},{headers:{
      'Cache-Control':'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control':'public, s-maxage=45'
    }})
  }catch(error){return unavailable(error.cause?.code||error.name)}
}
