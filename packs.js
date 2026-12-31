// Voice packs are disjoint. Children can open the map and audition the voice
// before downloading even the second sentence of the first lesson.
export const speechGroups={
 welcome:['hello','apple','rabbit','blue-ball'],
 first:['an-apple-please','another-apple','one','two','three','three-apples','yummy','we-did-it','look-apple'],
 friends:['wheres-the-bear','wheres-the-fox','wheres-the-rabbit','peekaboo','fox','bear','banana','strawberry','pop','jump','down','up','wow','lets-play','thank-you'],
 food:['a-banana-please','a-strawberry-please','a-carrot-please','carrot'],
 tide:['shell','boat','ball','splash','red-ball','yellow-ball','red','yellow','blue','fish','red-fish','blue-fish','yellow-fish'],
 bloom:['flower','wake-up','red-flower','blue-flower','yellow-flower'],
 bed:['moon','star','big-star','little-star','good-night','sleep']
}
export const pictures={
 orchard:['orchard','apple','basket','fox','branch','fox-eat'],
 map:['sea','logo','isle0','isle1','isle2','isle3'],
 crew:['bear','rabbit','fox-hi','bush','fox-jump','bear-jump','rabbit-jump','banana','strawberry'],
 shore:['beach','reef','boat','shell','blue-ball','yellow-ball','red-ball','bucket','pearl','red-fish','yellow-fish','blue-fish'],
 valley:['garden','sprout','can','carrot','blue-flower','yellow-flower','red-flower'],
 night:['night','moon','star','bear-sleep','fox-sleep','rabbit-sleep','lantern'],
 extras:['journal','lock','gold','balloon','fox-oh']
}
export const groupsForLesson=id=>[
 ['first'],['friends'],['friends'],['friends'],['food','friends','first'],
 ['first','tide','friends'],['tide','friends'],['tide'],['tide','friends'],['tide','friends'],
 ['bloom','friends','first'],['first','food'],['bloom','friends'],['bloom','friends'],['food','friends','first'],
 ['bed','first'],['friends'],['tide','friends','food','bed'],['bloom','friends'],['bed','friends']
][id]||[]
export const pictureForLesson=id=>id===0?'orchard':['crew','shore','valley','night'][Math.floor(id/5)]
