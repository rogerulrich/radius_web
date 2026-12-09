#!/bin/bash
B="$HOME/.claude/skills/gstack/browse/dist/browse.exe"
cd /c/Users/roger.ulrich/source/repos/Roger/radius_web
PAGES="home:/ ueber-uns:/team-1 zuweisende:/about-6 angebot:/services-4 radius-care:/team-3 standort-wauwil:/contact-5 standort-menziken:/kopie-von-standort-wauwil webinare:/about-5 partnerschaften:/kopie-von-zuweisende impressum:/general-5 datenschutz:/kopie-von-impressum x-angebotkontaktformular:/angebotkontaktformular x-datenschutzvereinbarung:/datenschutzvereinbarung x-blog:/blog x-post1:/post/discover-sustainable-eating-nutrition-counseling-tips x-menus:/menus?menu=nutrition-counseling-menu x-service-erste:/service-page/erste-ern%C3%A4hrungsberatung x-service-2:/service-page/2-und-weitere-konsultation-en x-service-ind:/service-page/individuelle-beratung x-book-online:/book-online"
for mode in desktop mobile; do
  if [ $mode = desktop ]; then "$B" useragent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"; "$B" viewport 1440x900;
  else "$B" useragent "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"; "$B" viewport 390x844; fi
  for p in $PAGES; do n=${p%%:*}; u=${p#*:}
    [ "$n" = home ] && [ -f _referenz/data/home-$mode.json ] && [ $mode = mobile ] && continue
    "$B" goto "https://www.radius-ernaehrung.ch$u" >/dev/null 2>&1; "$B" wait --networkidle >/dev/null 2>&1
    "$B" eval _dev/_scroll.js >/dev/null 2>&1
    "$B" screenshot _referenz/$n-$mode.png >/dev/null 2>&1
    "$B" eval _dev/_extract.js --raw > _referenz/data/$n-$mode.json 2>&1
    "$B" text > _referenz/data/$n-$mode.txt 2>&1
    echo "done $n $mode"
  done
done
echo ALLDONE
