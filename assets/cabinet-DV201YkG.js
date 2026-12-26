function r(o){const t=(1260+o*30)%1440,n=Math.floor(t/60);return t?`${n%12||12}:${t%60?"30":"00"} ${n<12?"am":"pm"}`:"midnight"}export{r as c};
