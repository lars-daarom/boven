# echte maten in meters. v=vliegtuig (lengte, spanwijdte, rompdiameter, pijlstelling, ...)
def v(L,S,D,pijl=27,**k): return dict(soort='vliegtuig',L=L,S=S,D=D,pijl=pijl,**k)
O=lambda *f:[('jet',x) for x in f]           # motoren onder de vleugel, plek als deel van halve spanwijdte
ACHTER=[('achter',0)]; P=lambda *f:[('prop',x) for x in f]
GROEPEN=[('Airbus',[
 ('A318','Airbus A318',v(31.44,34.1,3.95,le=.27)),('A319','Airbus A319',v(33.84,35.8,3.95,le=.28)),('A320','Airbus A320',v(37.57,35.8,3.95)),('A321','Airbus A321',v(44.51,35.8,3.95,le=.325)),
 ('BCS1','Airbus A220-100',v(35,35.1,3.5,25)),('BCS3','Airbus A220-300',v(38.7,35.1,3.5,25,le=.31)),
 ('A332','Airbus A330-200',v(58.8,60.3,5.64,30,le=.29,re=1.5)),('A333','Airbus A330-300',v(63.7,60.3,5.64,30,le=.31,re=1.5)),
 ('A343','Airbus A340-300',v(63.7,60.3,5.64,30,le=.31,re=1.15,mot=O(.32,.65))),('A346','Airbus A340-600',v(75.4,63.5,5.64,31,le=.34,re=1.35,mot=O(.32,.65))),
 ('A359','Airbus A350-900',v(66.8,64.75,5.96,32,le=.30,re=1.75)),('A388','Airbus A380-800',v(72.7,79.75,7.14,33,le=.23,h=1.2,re=1.7,mot=O(.37,.65),c0=.27,fh=14)),
 ('A3ST','Airbus Beluga',v(56.2,44.8,5.64,28,le=.33,re=1.45,bult=[(.10,1),(.125,1.35),(.19,1.8),(.6,1.8),(.84,1.1),(1,1)],breed=1.2,fh=9))]),
('Boeing',[
 ('B736','Boeing 737-600',v(31.2,34.3,3.76,25,le=.27,rug=1.5)),('B737','Boeing 737-700',v(33.6,35.8,3.76,25,le=.28,rug=1.5)),('B738','Boeing 737-800',v(39.5,35.8,3.76,25,rug=1.5)),('B739','Boeing 737-900',v(42.1,35.8,3.76,25,le=.315,rug=1.5)),
 ('B744','Boeing 747-400',v(70.7,64.4,6.5,37,le=.23,re=1.35,mot=O(.38,.67),bult=[(.05,1.12),(.09,1.42),(.26,1.42),(.36,1),(1,1)],fh=10)),('B748','Boeing 747-8',v(76.3,68.4,6.5,37,le=.25,re=1.5,mot=O(.38,.67),bult=[(.05,1.12),(.09,1.42),(.32,1.42),(.42,1),(1,1)],fh=10)),
 ('B752','Boeing 757-200',v(47.3,38,3.76,25,re=1.3)),('B753','Boeing 757-300',v(54.4,38,3.76,25,le=.34,re=1.3)),
 ('B762','Boeing 767-200',v(48.5,47.6,5.03,31,le=.27,re=1.4)),('B763','Boeing 767-300',v(54.9,47.6,5.03,31,le=.30,re=1.4)),('B764','Boeing 767-400',v(61.4,51.9,5.03,31,le=.32,re=1.4)),
 ('B772','Boeing 777-200',v(63.7,60.9,6.2,31,le=.30,re=1.95)),('B773','Boeing 777-300',v(73.9,64.8,6.2,31,le=.33,re=1.95)),
 ('B788','Boeing 787-8',v(56.7,60.1,5.77,32,le=.27,re=1.7)),('B789','Boeing 787-9',v(62.8,60.1,5.77,32,le=.30,re=1.7))]),
('Regionaal',[
 ('E170','Embraer E170',v(29.9,26,3.1,24,re=.9)),('E190','Embraer E190',v(36.2,28.7,3.1,24,le=.32,re=1)),
 ('CRJ7','Bombardier CRJ700',v(32.3,23.2,2.69,27,le=.40,mot=ACHTER,re=.8,T=1)),('CRJ9','Bombardier CRJ900',v(36.2,24.9,2.69,27,le=.42,mot=ACHTER,re=.8,T=1)),
 ('B462','BAe 146',v(28.6,26.3,3.56,15,le=.33,hoog=1,T=1,re=.75,mot=O(.33,.6),c0=.2,c1=.08)),
 ('AT43','ATR 42',v(22.67,24.57,2.87,3,le=.40,hoog=1,T=1,re=.6,mot=P(.33),pr=2,c0=.12,c1=.065)),('AT72','ATR 72',v(27.17,27.05,2.87,3,le=.42,hoog=1,T=1,re=.6,mot=P(.3),pr=2,c0=.12,c1=.065)),
 ('DH8D','Dash 8 Q400',v(32.8,28.4,2.69,3,le=.42,hoog=1,T=1,re=.65,mot=P(.31),pr=2.05,c0=.12,c1=.065))]),
('Klein en zakelijk',[
 ('C550','Cessna Citation II',v(14.4,15.9,1.63,3,le=.42,mot=ACHTER,re=.5,c0=.16,c1=.07,fh=2.7)),('GLF5','Gulfstream V',v(29.4,28.5,2.4,33,le=.38,mot=ACHTER,re=.85,T=1,c0=.21,c1=.07)),
 ('P28A','Piper PA-28',v(7.25,9.2,1.15,0,klein=1,le=.27,mot=[],neusprop=.95,c0=.19,c1=.13,fh=1.15)),('C172','Cessna 172',v(8.28,11,1.1,0,klein=1,le=.24,hoog=1,mot=[],neusprop=.95,c0=.16,c1=.11,fh=1.2)),
 ('AS21','ASK 21 zweefvliegtuig',v(8.35,17,.78,0,zweef=1,le=.30,mot=[],T=1,c0=.075,c1=.035,fh=1.1,hs=3.1)),
 ('ULAC','Ultralight',dict(soort='ultralight')),('GYRO','Gyrocopter',dict(soort='gyro'))]),
('Helikopters en drones',[
 ('EC35','Eurocopter EC135',dict(soort='heli')),('H47','Chinook',dict(soort='chinook')),('DRON','Drone',dict(soort='quad')),('Q9','MQ-9 Reaper',dict(soort='reaper'))]),
('Lichter dan lucht',[('BALL','Luchtballon',dict(soort='ballon')),('SHIP','Luchtschip',dict(soort='luchtschip')),('GLID','Paraglider',dict(soort='paraglider'))]),
('Overig',[
 ('A225','Antonov An-225',v(84,88.4,6.4,30,le=.30,hoog=1,re=1.3,mot=O(.27,.46,.65),dubbel=1,fh=9,hs=32)),('C130','Lockheed C-130',v(29.8,40.4,4.3,1,le=.36,hoog=1,re=.75,mot=P(.26,.52),pr=2.1,c0=.13,c1=.065,fh=8)),
 ('F16','F-16 straaljager',v(15.06,9.96,1.3,40,le=.36,mot=[],jager=1,c0=.56,c1=.13,fh=2.7,hs=5.6)),('SERV','Voertuig op de luchthaven',dict(soort='auto'))])]
