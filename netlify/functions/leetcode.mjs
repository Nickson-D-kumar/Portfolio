export const config = {path:'/api/leetcode'}

const query = `query PortfolioStats($username: String!) {
  matchedUser(username: $username) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
  }
}`

export default async function leetcode(){
  const username=process.env.LEETCODE_USERNAME?.trim() || 'NicksonDKumar'
  const unavailable=()=>Response.json({available:false},{headers:{'Cache-Control':'no-store'}})
  try{
    const result=await fetch('https://leetcode.com/graphql/',{
      method:'POST',
      headers:{'Content-Type':'application/json',Referer:'https://leetcode.com/'},
      body:JSON.stringify({query,variables:{username}}),
      signal:AbortSignal.timeout(6500)
    })
    if(!result.ok)return unavailable()
    const rows=(await result.json()).data?.matchedUser?.submitStatsGlobal?.acSubmissionNum
    const counts={}
    for(const key of ['All','Easy','Medium','Hard']){
      const value=rows?.find(row=>row.difficulty===key)?.count
      if(!Number.isSafeInteger(value)||value<0)return unavailable()
      counts[key]=value
    }
    return Response.json({username,counts},{headers:{
      'Cache-Control':'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control':'public, s-maxage=45'
    }})
  }catch{return unavailable()}
}
