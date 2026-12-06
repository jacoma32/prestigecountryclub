export function rememberScore(w,shots,par){
 const badges=w.golfBadges??={};
 if(shots===1)badges.ace=true;
 if(shots===par)badges.par=true;
 if(shots===par-1)badges.birdie=true;
 if(shots===par-2)badges.eagle=true;
 if(shots<=par-3)badges.albatross=true;
}
