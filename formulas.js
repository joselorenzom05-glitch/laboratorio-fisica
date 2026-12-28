// Fórmulas del laboratorio. Cada renglón: clave | nombre | ecuación | letras | aclaración.
// Letras: símbolo tipo[:unidad] nombre [=valor de ejemplo]. ~ después del tipo: puede ser negativa.
'use strict';
const Formulas=(()=>{const T={
'Mecánica':`
mru|Movimiento a velocidad constante|x = x0 + v*t|x L~ posición final; x0 L~ posición inicial =0; v v~ velocidad =20; t t tiempo =5
mrua1|Velocidad con aceleración constante|v = v0 + a*t|v v~ velocidad final; v0 v~ velocidad inicial =0; a a~ aceleración =9.81; t t tiempo =2
mrua2|Posición con aceleración constante|x = x0 + v0*t + a*t^2/2|x L~ posición final; x0 L~ posición inicial =0; v0 v~ velocidad inicial =5; a a~ aceleración =2; t t tiempo =4
mrua3|Velocidad sin conocer el tiempo|v^2 = v0^2 + 2*a*Dx|v v velocidad final; v0 v velocidad inicial =0; a a~ aceleración =3; Dx L~ distancia recorrida =50
caida|Tiempo de caída libre|t = sqrt(2*h/g)|t t tiempo de caída; h L altura =20; g a gravedad =9.81|Sin aire y soltado desde el reposo.
alcance|Alcance de un tiro parabólico|R = v0^2*sin(2*theta)/g|R L alcance; v0 v velocidad inicial =20; theta an ángulo de salida =45; g a gravedad =9.81|Sale y cae a la misma altura, sin aire. Casi siempre hay dos ángulos que dan el mismo alcance.
altmax|Altura máxima de un tiro|h = (v0*sin(theta))^2/(2*g)|h L altura máxima; v0 v velocidad inicial =20; theta an ángulo de salida =60; g a gravedad =9.81|Medida desde el punto de salida, sin aire.
vuelo|Tiempo de vuelo de un tiro|t = (v0*sin(theta) + sqrt((v0*sin(theta))^2 + 2*g*h))/g|t t tiempo de vuelo; v0 v velocidad inicial =20; theta an ángulo de salida =45; h L altura de salida =0; g a gravedad =9.81|Hasta tocar el piso, sin aire.
trayec|Trayectoria de un tiro|y = y0 + x*tan(theta) - g*x^2/(2*v0^2*cos(theta)^2)|y L~ altura en ese punto; y0 L altura de salida =0; x L distancia horizontal =10; theta an ángulo de salida =45; v0 v velocidad inicial =15; g a gravedad =9.81|Sin aire.
newton2|Segunda ley de Newton|F = m*a|F F~ fuerza neta; m m masa =5; a a~ aceleración =2
peso|Peso|W = m*g|W F peso; m m masa =70; g a gravedad =9.81
friccion|Fricción cinética|f = mu_k*N|f F fuerza de fricción; mu_k x coeficiente de fricción cinética =0.4; N F fuerza normal =100
plano|Bajar por una rampa con fricción|a = g*(sin(theta) - mu_k*cos(theta))|a a~ aceleración; g a gravedad =9.81; theta an inclinación =30; mu_k x coeficiente de fricción cinética =0.2|Positiva si acelera hacia abajo. Vale mientras se desliza.
planomin|Inclinación a la que empieza a resbalar|tan(theta) = mu_s|theta an inclinación; mu_s x coeficiente de fricción estática =0.5
planov|Rapidez al final de una rampa|v = sqrt(2*g*d*(sin(theta) - mu_k*cos(theta)))|v v rapidez al final; g a gravedad =9.81; d L distancia sobre la rampa =3; theta an inclinación =30; mu_k x coeficiente de fricción cinética =0.2|Soltado desde el reposo.
rodar|Aceleración al rodar por una rampa|a = g*sin(theta)/(1 + b)|a a aceleración; g a gravedad =9.81; theta an inclinación =20; b x factor de forma, I/mR² =0.4|b = 2/5 en una esfera, 2/3 en una esfera hueca, 1/2 en un cilindro y 1 en un aro.
atwood|Máquina de Atwood|a = (m1 - m2)*g/(m1 + m2 + M/2)|a a~ aceleración; m1 m masa que baja =2; m2 m masa que sube =1.6; M m masa de las poleas =0; g a gravedad =9.81|M es la suma de las poleas, como discos macizos.
atwoodt|Tensión en la máquina de Atwood|F_T = 2*m1*m2*g/(m1 + m2)|F_T F tensión de la cuerda; m1 m una masa =2; m2 m la otra masa =1.6; g a gravedad =9.81|Con poleas sin masa.
circ|Fuerza para dar vueltas|F = m*v^2/r|F F fuerza hacia el centro; m m masa =1; v v rapidez =5; r L radio =2
acirc|Aceleración centrípeta|a = omega^2*r|a a aceleración hacia el centro; omega w velocidad angular =6; r L radio =0.5
curva|Rapidez máxima en una curva plana|v = sqrt(mu_s*g*r)|v v:km/h rapidez máxima; mu_s x fricción estática =0.7; g a gravedad =9.81; r L radio de la curva =50
rizo|Altura mínima para completar un rizo|h = 5*r/2|h L altura de salida; r L radio del rizo =2|Deslizando sin fricción desde el reposo.
ecin|Energía cinética|K = m*v^2/2|K E energía cinética; m m masa =2; v v rapidez =10
epot|Energía potencial de altura|U_g = m*g*h|U_g E~ energía potencial; m m masa =2; g a gravedad =9.81; h L~ altura =5
conserva|Conservación de la energía|m*g*h1 + m*v1^2/2 = m*g*h2 + m*v2^2/2|v2 v rapidez al final; h1 L~ altura al principio =10; v1 v rapidez al principio =0; h2 L~ altura al final =0; g a gravedad =9.81; m m masa =1|Sin fricción. La masa se cancela: prueba a cambiarla.
trabajo|Trabajo de una fuerza|W = F*d*cos(theta)|W E~ trabajo; F F fuerza =50; d L distancia =4; theta an ángulo entre fuerza y movimiento =30
potencia|Potencia|P = W/Dt|P P potencia; W E trabajo o energía =1000; Dt t tiempo =5
potfv|Potencia de una fuerza en movimiento|P = F*v|P P:kW potencia; F F fuerza =400; v v:km/h rapidez =90
hooke|Fuerza de un resorte|F = k*x|F F~ fuerza; k k constante del resorte =200; x L~ cuánto se estira =0.1
eresorte|Energía de un resorte|U_e = k*x^2/2|U_e E energía guardada; k k constante del resorte =200; x L cuánto se estira =0.1
momento|Momento lineal|p = m*v|p p~ momento; m m masa =2; v v~ velocidad =10
impulso|Impulso|F*Dt = m*(v2 - v1)|F F~ fuerza promedio; Dt t:ms duración del contacto =5; m m:g masa =145; v2 v~ velocidad después =40; v1 v~ velocidad antes =-35
choque1|Choque de frente: velocidad del primero|v1_p = ((m1 - e*m2)*v1 + (1 + e)*m2*v2)/(m1 + m2)|v1_p v~ velocidad del 1 después; m1 m masa 1 =2; m2 m masa 2 =1; v1 v~ velocidad del 1 antes =3; v2 v~ velocidad del 2 antes =-1; e x restitución =1|e = 1 es un choque elástico y e = 0 los deja pegados.
choque2|Choque de frente: velocidad del segundo|v2_p = ((m2 - e*m1)*v2 + (1 + e)*m1*v1)/(m1 + m2)|v2_p v~ velocidad del 2 después; m1 m masa 1 =2; m2 m masa 2 =1; v1 v~ velocidad del 1 antes =3; v2 v~ velocidad del 2 antes =-1; e x restitución =1|e = 1 es un choque elástico y e = 0 los deja pegados.
pegan|Choque en el que quedan pegados|m1*v1 + m2*v2 = (m1 + m2)*v|v v~ velocidad final; m1 m masa 1 =2; m2 m masa 2 =1; v1 v~ velocidad del 1 =3; v2 v~ velocidad del 2 =0
rebote|Altura a la que rebota|h2 = e^2*h1|h2 L altura del rebote; e x restitución =0.8; h1 L altura desde la que cae =2
torca|Torca|tau = r*F*sin(theta)|tau to torca; r L brazo =0.3; F F fuerza =100; theta an ángulo entre brazo y fuerza =90
rotac|Segunda ley de Newton para el giro|tau = I*alpha|tau to~ torca neta; I I momento de inercia =0.5; alpha al~ aceleración angular =4
palanca|Equilibrio de una palanca|F1*d1 = F2*d2|F1 F fuerza 1; d1 L brazo 1 =2; F2 F fuerza 2 =300; d2 L brazo 2 =0.5
inesf|Inercia de una esfera maciza|I = 2*m*R^2/5|I I momento de inercia; m m masa =3; R L radio =0.2
incil|Inercia de un cilindro o disco|I = m*R^2/2|I I momento de inercia; m m masa =3; R L radio =0.2
invar|Inercia de una varilla por su centro|I = m*L^2/12|I I momento de inercia; m m masa =3; L L largo =1
steiner|Teorema de los ejes paralelos|I = I_cm + m*d^2|I I inercia en el nuevo eje; I_cm I inercia en el centro de masa =0.1; m m masa =3; d L distancia entre los ejes =0.5
krot|Energía de giro|K = I*omega^2/2|K E energía de giro; I I momento de inercia =0.5; omega w velocidad angular =10
lang|Conservación del momento angular|I1*omega1 = I2*omega2|omega2 w velocidad angular al final; I1 I inercia al principio =4; omega1 w velocidad angular al principio =2; I2 I inercia al final =1.5
arrastre|Fuerza de arrastre|F_D = rho*C_D*A*v^2/2|F_D F fuerza de arrastre; rho de densidad del fluido =1.204; C_D x coeficiente de arrastre =0.47; A A área de frente =0.05; v v rapidez =20
vterm|Rapidez terminal|v = sqrt(2*m*g/(rho*C_D*A))|v v rapidez terminal; m m masa =80; g a gravedad =9.81; rho de densidad del aire =1.204; C_D x coeficiente de arrastre =1; A A área de frente =0.7
osc|Periodo de una masa con resorte|T = 2*pi*sqrt(m/k)|T t periodo; m m masa =0.5; k k constante del resorte =50
oscx|Posición de un oscilador|x = A*cos(omega*t + phi)|x L~ posición; A L amplitud =0.1; omega w frecuencia angular =10; t t tiempo =0.2; phi an fase =0
oscv|Rapidez máxima de un oscilador|v = A*sqrt(k/m)|v v rapidez máxima; A L amplitud =0.1; k k constante del resorte =50; m m masa =0.5
oscam|Oscilador con fricción|omega_d = sqrt(k/m - (b/(2*m))^2)|omega_d w frecuencia con fricción; k k constante del resorte =50; m m masa =0.5; b b amortiguamiento =1|Si la raíz sale negativa, regresa sin oscilar.
resam|Amplitud de un oscilador forzado|A = F0/sqrt((k - m*omega^2)^2 + (b*omega)^2)|A L amplitud; F0 F fuerza máxima =3; k k constante del resorte =50; m m masa =2; omega w frecuencia de la fuerza =5; b b amortiguamiento =0.6
acop|Dos masas acopladas: modo rápido|omega2 = sqrt((k + 2*kappa)/m)|omega2 w frecuencia del modo opuesto; k k resorte de cada una con la pared =5; kappa k resorte que las une =1; m m masa =1|En el modo lento se mueven juntas con ω₁ = √(k/m).
batido|Cada cuánto se devuelven la energía|T_b = 2*pi/(sqrt((k + 2*kappa)/m) - sqrt(k/m))|T_b t tiempo de ida y vuelta de la energía; k k resorte de cada una con la pared =5; kappa k resorte que las une =0.5; m m masa =1
trompo|Precesión de un trompo|Omega_pr = m*g*d/(I*omega)|Omega_pr w precesión; m m masa =0.5; g a gravedad =9.81; d L distancia de la punta al centro de masa =0.04; I I inercia del giro =0.0002; omega w:rev/s giro =30|Para giros rápidos.`,
'Péndulos':`
pend|Periodo de un péndulo|T = 2*pi*sqrt(l/g)|T t periodo; l L largo del hilo =1; g a gravedad =9.81|Para ángulos chicos, menos de unos 15°.
pendg|Periodo con ángulo grande|T = 2*pi*sqrt(l/g)*(1 + theta^2/16 + 11*theta^4/3072)|T t periodo; l L largo del hilo =1; g a gravedad =9.81; theta an ángulo desde el que se suelta =40|Muy buena hasta unos 90°.
pendv|Rapidez en el punto más bajo|v = sqrt(2*g*l*(1 - cos(theta)))|v v rapidez abajo; g a gravedad =9.81; l L largo del hilo =1; theta an ángulo desde el que se suelta =40
pendf|Tensión en el punto más bajo|F_T = m*g*(3 - 2*cos(theta))|F_T F tensión del hilo; m m masa =1; g a gravedad =9.81; theta an ángulo desde el que se suelta =40
pfis|Péndulo físico|T = 2*pi*sqrt(I/(m*g*d))|T t periodo; I I inercia respecto al pivote =0.33; m m masa =1; g a gravedad =9.81; d L del pivote al centro de masa =0.5
pdob1|Péndulo doble: modo lento|omega1 = sqrt(g*((1+u)*(l1+l2) - sqrt((1+u)^2*(l1+l2)^2 - 4*(1+u)*l1*l2))/(2*l1*l2))|omega1 w frecuencia angular; g a gravedad =9.81; u x masa de abajo entre la de arriba =1; l1 L largo de arriba =1; l2 L largo de abajo =1|Para ángulos chicos: los dos brazos se mueven juntos.
pdob2|Péndulo doble: modo rápido|omega2 = sqrt(g*((1+u)*(l1+l2) + sqrt((1+u)^2*(l1+l2)^2 - 4*(1+u)*l1*l2))/(2*l1*l2))|omega2 w frecuencia angular; g a gravedad =9.81; u x masa de abajo entre la de arriba =1; l1 L largo de arriba =1; l2 L largo de abajo =1|Para ángulos chicos: cada brazo va por su lado.
fouc|Giro del péndulo de Foucault|omega = Omega*sin(phi)|omega w:°/h giro del plano; Omega w:°/h giro de la Tierra =15.041; phi an latitud =25.7
foucT|Tiempo en dar una vuelta completa|T = T_d/sin(phi)|T t:h tiempo de una vuelta; T_d t:h día sideral =23.934; phi an latitud =25.7`,
'Ondas':`
onda|Rapidez, frecuencia y longitud de onda|v = lambda*f|v v rapidez; lambda L longitud de onda =0.78; f f frecuencia =440
somera|Olas en agua poco profunda|v = sqrt(g*h)|v v rapidez de la ola; g a gravedad =9.81; h L profundidad =0.5|Cuando la ola es mucho más larga que la profundidad.
young|Doble rendija: ángulo de cada máximo|d*sin(theta) = m*lambda|theta an ángulo; d L:mm separación de las rendijas =0.25; m n orden del máximo =1; lambda L:nm longitud de onda =633
youngy|Doble rendija: separación de las franjas|Dy = lambda*L/d|Dy L:mm distancia entre franjas; lambda L:nm longitud de onda =633; L L distancia a la pantalla =2; d L:mm separación de las rendijas =0.25|Para ángulos chicos.
rend1|Una rendija: primera zona oscura|w*sin(theta) = lambda|theta an ángulo; w L:µm ancho de la rendija =50; lambda L:nm longitud de onda =633
cuerdav|Rapidez en una cuerda|v = sqrt(F_T/mu)|v v rapidez; F_T F tensión =80; mu dl:g/m densidad lineal =5
cuerdaf|Notas de una cuerda|f = n*sqrt(F_T/mu)/(2*L)|f f frecuencia; n n número de armónico =1; F_T F tensión =80; mu dl:g/m densidad lineal =5; L L largo =0.65
tuboab|Tubo abierto por los dos lados|f = n*v/(2*L)|f f frecuencia; n n armónico =1; v v rapidez del sonido =343; L L largo =0.5
tubocer|Tubo cerrado por un lado|f = n*v/(4*L)|f f frecuencia; n n armónico impar =1; v v rapidez del sonido =343; L L largo =0.5|Solo n = 1, 3, 5…
doppler|Efecto Doppler del sonido|f_p = f*(v + v_o)/(v - v_f)|f_p f frecuencia que oyes; f f frecuencia emitida =440; v v rapidez del sonido =343; v_o v~ rapidez del que oye, si se acerca =0; v_f v~ rapidez de la fuente, si se acerca =30
decib|Nivel de sonido|beta = 10*log10(I/I0)|beta va~ nivel en decibeles; I In intensidad =0.00001
puls|Pulsaciones entre dos tonos|f_b = f1 - f2|f_b f pulsaciones por segundo; f1 f tono agudo =442; f2 f tono grave =440
snell|Ley de Snell|n1*sin(theta1) = n2*sin(theta2)|theta2 an ángulo al salir; n1 x índice del primer medio =1; theta1 an ángulo al entrar =45; n2 x índice del segundo medio =1.52|Los ángulos se miden desde la perpendicular.
critico|Ángulo crítico|sin(theta_c) = n2/n1|theta_c an ángulo crítico; n2 x índice de afuera =1; n1 x índice de adentro =1.52|Con un ángulo mayor, toda la luz se refleja.
lente|Lente delgada o espejo|1/f = 1/p + 1/q|q L:cm~ distancia a la imagen; f L:cm~ distancia focal =10; p L:cm~ distancia al objeto =30|Si q sale negativa, la imagen es virtual.
aumento|Aumento de una lente|M = -q/p|M x~ aumento; q L:cm~ distancia a la imagen =15; p L:cm distancia al objeto =30|Negativo: la imagen sale de cabeza.
fabric|Ecuación del fabricante de lentes|1/f = (n - 1)*(1/R1 - 1/R2)|f L:cm~ distancia focal; n x índice del vidrio =1.52; R1 L:cm~ radio de la primera cara =10; R2 L:cm~ radio de la segunda cara =-10
malla|Rejilla de difracción|d*sin(theta) = m*lambda|theta an ángulo; d L:µm separación entre líneas =1.667; m n orden =1; lambda L:nm longitud de onda =550
brew|Ángulo de Brewster|tan(theta_B) = n2/n1|theta_B an ángulo en que lo reflejado sale polarizado; n2 x índice del segundo medio =1.52; n1 x índice del primer medio =1
semit|Notas de la escala|f = f0*2^(n/12)|f f frecuencia; f0 f nota de referencia =440; n va~ semitonos de distancia =3
fcua|Armónicos de una onda cuadrada|b_n = 4*A/(n*pi)|b_n x tamaño del armónico; A x altura de la onda =1; n n armónico impar =3|Solo tiene armónicos impares.`,
'Electromagnetismo':`
coulomb|Fuerza entre dos cargas|F = ke*q1*q2/r^2|F F~ fuerza; q1 q:µC~ carga 1 =2; q2 q:µC~ carga 2 =3; r L distancia =0.1|Positiva: se repelen.
campoq|Campo de una carga|E = ke*q/r^2|E Ef~ campo eléctrico; q q:nC~ carga =1; r L distancia =0.5
potq|Potencial de una carga|V = ke*q/r|V V~ potencial; q q:nC~ carga =1; r L distancia =0.5
gauss|Ley de Gauss|Phi = Q/eps0|Phi Fe~ flujo eléctrico; Q q:nC~ carga encerrada =1
fuerzaE|Fuerza de un campo eléctrico|F = q*E|F F~ fuerza; q q:e~ carga =1; E Ef campo =1000
lorentz|Fuerza magnética|F = q*v*B*sin(theta)|F F fuerza; q q:e carga =1; v v rapidez =1000000; B B campo magnético =0.1; theta an ángulo con el campo =90
ciclo|Radio de giro en un campo magnético|r = m*v/(q*B)|r L radio; m m:mₑ masa =1; v v velocidad perpendicular al campo =1000000; q q:e carga =1; B B:mT campo magnético =1|Para velocidades mucho menores que la de la luz.
ciclof|Frecuencia de ciclotrón|f = q*B/(2*pi*m)|f f vueltas por segundo; q q:e carga =1; B B campo magnético =1; m m:u masa =1.00728
selec|Selector de velocidades|v = E/B|v v velocidad que pasa derecho; E Ef campo eléctrico =10000; B B:mT campo magnético =10
krel|Energía cinética relativista|K = m*cl^2*(1/sqrt(1 - v^2/cl^2) - 1)|K E:MeV energía cinética; m m:mₑ masa =1; v v:c rapidez =0.9
ohm|Ley de Ohm|V = I*R|V V voltaje; I i corriente =2; R R resistencia =6
pelec|Potencia eléctrica|P = V*I|P P potencia; V V voltaje =120; I i corriente =5
joule|Calor en una resistencia|P = I^2*R|P P potencia; I i corriente =2; R R resistencia =6
rserie|Resistencias en serie|R = R1 + R2|R R resistencia total; R1 R resistencia 1 =100; R2 R resistencia 2 =220
rpar|Resistencias en paralelo|1/R = 1/R1 + 1/R2|R R resistencia total; R1 R resistencia 1 =100; R2 R resistencia 2 =220
resis|Resistencia de un alambre|R = rho*L/A|R R resistencia; rho Rm resistividad =0.0000000168; L L largo =10; A A:mm² área =1
placas|Capacitor de placas|C = eps0*eps_r*A/d|C C:pF capacitancia; eps_r x constante dieléctrica =1; A A:cm² área =100; d L:mm separación =1
capq|Carga de un capacitor|Q = C*V|Q q:µC carga; C C:µF capacitancia =10; V V voltaje =12
capu|Energía de un capacitor|U = C*V^2/2|U E energía; C C:µF capacitancia =10; V V voltaje =12
rc|Carga de un circuito RC|V = V0*(1 - exp(-t/(R*C)))|V V voltaje del capacitor; V0 V voltaje de la fuente =12; t t:ms tiempo =10; R R:kΩ resistencia =1; C C:µF capacitancia =10
lc|Resonancia de un circuito LC|f = 1/(2*pi*sqrt(L*C))|f f:kHz frecuencia; L H:mH inductancia =1; C C:nF capacitancia =100
rlc|Impedancia de un circuito RLC|Z = sqrt(R^2 + (2*pi*f*L - 1/(2*pi*f*C))^2)|Z R impedancia; R R resistencia =100; f f frecuencia =60; L H:mH inductancia =200; C C:µF capacitancia =20
alambre|Campo de un alambre recto|B = mu0*I/(2*pi*r)|B B:µT campo magnético; I i corriente =10; r L:cm distancia =5
solen|Campo de un solenoide|B = mu0*n*I|B B:mT campo magnético; n io vueltas por metro =1000; I i corriente =2
faraday|Ley de Faraday|V = N*DPhi/Dt|V V voltaje inducido; N n vueltas =100; DPhi Fb cambio de flujo =0.002; Dt t tiempo =0.1|Solo el tamaño; el signo lo da la ley de Lenz.
fembarra|Voltaje en una barra que se mueve|V = B*L*v|V V voltaje; B B campo magnético =0.5; L L largo =0.2; v v rapidez =3
trafo|Transformador|V2 = V1*N2/N1|V2 V voltaje de salida; V1 V voltaje de entrada =120; N2 n vueltas de salida =50; N1 n vueltas de entrada =500
luzf|Frecuencia y longitud de onda de la luz|lambda = cl/f|lambda L longitud de onda; f f:MHz frecuencia =100
radres|Resistencia de radiación de una antena corta|R_r = 20*pi^2*(l/lambda)^2|R_r Rn resistencia de radiación, en Ω; l L largo de la antena =0.3; lambda L longitud de onda =3|Dipolo corto con corriente que cae a cero en las puntas.
antp|Intensidad de una antena|I = 3*P*sin(theta)^2/(8*pi*r^2)|I In intensidad; P P potencia emitida =100; theta an ángulo con la antena =90; r L distancia =1000`,
'Cuántica':`
foton|Energía de un fotón|E = hp*cl/lambda|E E:eV energía; lambda L:nm longitud de onda =500
fotof|Energía de un fotón por su frecuencia|E = hp*f|E E:eV energía; f f:THz frecuencia =600
fotoel|Efecto fotoeléctrico|K_m = hp*cl/lambda - W|K_m E:eV~ energía máxima del electrón; lambda L:nm longitud de onda =300; W E:eV función trabajo =2.28|Si sale negativa, no arranca electrones.
fotov|Voltaje de frenado|qe*V_0 = hp*f - W|V_0 V~ voltaje de frenado; f f:THz frecuencia =1000; W E:eV función trabajo =2.28
umbral|Longitud de onda umbral|lambda_0 = hp*cl/W|lambda_0 L:nm longitud de onda más larga que arranca electrones; W E:eV función trabajo =2.28
compton|Efecto Compton|lambda_p - lambda = lC*(1 - cos(theta))|lambda_p L:Å longitud de onda después; lambda L:Å longitud de onda antes =0.7; theta an ángulo de desviación =90
broglie|Longitud de onda de De Broglie|lambda = hp/(m*v)|lambda L:nm longitud de onda; m m:mₑ masa =1; v v rapidez =1000000
broglieE|Longitud de onda por la energía|lambda = hp/sqrt(2*m*E)|lambda L:nm longitud de onda; m m:mₑ masa =1; E E:eV energía cinética =0.4|Sin relatividad.
heis|Principio de incertidumbre|Dx*Dp = hb/2|Dp p incertidumbre mínima del momento; Dx L:nm incertidumbre de la posición =0.1
pozoinf|Niveles de una caja|E_n = n^2*hp^2/(8*m*L^2)|E_n E:eV energía; n n nivel =1; m m:mₑ masa =1; L L:nm ancho =1|Con paredes infinitas.
osccu|Niveles de un oscilador|E_n = (n + 1/2)*hb*omega|E_n E:eV energía; n n nivel, desde 0 =0; omega w frecuencia angular =150000000000000
hidro|Niveles del hidrógeno|E_n = -Ry*Z^2/n^2|E_n E:eV~ energía; Z n protones en el núcleo =1; n n nivel =2
rydb|Luz entre dos niveles del hidrógeno|hp*cl/lambda = Ry*Z^2*(1/n1^2 - 1/n2^2)|lambda L:nm longitud de onda; Z n protones en el núcleo =1; n1 n nivel de abajo =2; n2 n nivel de arriba =3
rorb|Radio medio de un orbital|r_m = a0*(3*n^2 - l*(l + 1))/(2*Z)|r_m L:nm radio medio; n n nivel =2; l n momento angular =1; Z n protones en el núcleo =1
tunelex|Túnel por una barrera|P = 1/(1 + V^2*sinh(w*sqrt(2*m*(V - E))/hb)^2/(4*E*(V - E)))|P x:% probabilidad de pasar; V E:eV altura de la barrera =0.5; E E:eV energía =0.4; w L:nm ancho =0.5; m m:mₑ masa =1|Exacta para una barrera cuadrada, con E menor que V.
tunelap|Túnel, forma aproximada|P = 16*(E/V)*(1 - E/V)*exp(-2*w*sqrt(2*m*(V - E))/hb)|P x:% probabilidad de pasar; E E:eV energía =0.4; V E:eV altura de la barrera =1; w L:nm ancho =1; m m:mₑ masa =1|Para barreras anchas o altas.
escalon|Rebote en un escalón|R = ((sqrt(E) - sqrt(E - V))/(sqrt(E) + sqrt(E - V)))^2|R x:% probabilidad de rebotar; E E:eV energía =0.6; V E:eV altura del escalón =0.5|Con E mayor que V.
zeeman|Separación Zeeman del espín|DE = g_s*qe*hb*B/(2*me)|DE E:meV separación; g_s x factor g del electrón =2.0023; B B campo magnético =1
larmor|Frecuencia de Larmor del electrón|f = g_s*qe*B/(4*pi*me)|f f:GHz frecuencia; g_s x factor g =2.0023; B B campo magnético =0.34
sgern|Desviación en Stern-Gerlach|d = mu_z*G_B*L^2/(2*m*v^2)|d L:mm desviación al salir del imán; mu_z muB momento magnético =1; G_B gB gradiente del campo =1000; L L largo del imán =0.035; m m:u masa del átomo =107.87; v v rapidez =550
espin|Probabilidad al medir un espín inclinado|P = cos(theta/2)^2|P x:% probabilidad de salir arriba; theta an ángulo entre los dos ejes =60
chsh|Correlación de dos fotones entrelazados|E = cos(2*(alpha - beta))|E va~ correlación; alpha an~ ángulo del primero =0; beta an~ ángulo del segundo =22.5
rotor|Niveles de giro de una molécula|E_J = hb^2*J*(J + 1)/(2*I)|E_J E:meV energía; J n número cuántico =1; I I inercia de la molécula =0.000000000000000000000000000000000000000000000145`,
'Computación cuántica':`
bloch|Probabilidad de medir 1|P1 = sin(theta/2)^2|P1 x:% probabilidad de medir 1; theta an ángulo desde el polo |0⟩ =90
rabi|Oscilación de Rabi|P1 = Omega^2/(Omega^2 + Delta^2)*sin(sqrt(Omega^2 + Delta^2)*t/2)^2|P1 x:% probabilidad de medir 1; Omega wM frecuencia de Rabi =10; Delta wM~ desafinación del pulso =0; t t:ns duración del pulso =50
pipulso|Duración de un pulso π|t = pi/Omega|t t:ns duración; Omega wM frecuencia de Rabi =10
t1|Un qubit que se relaja|P1 = P0*exp(-t/T_1)|P1 x:% probabilidad de seguir en 1; P0 x:% probabilidad al principio =100; t t:µs tiempo =20; T_1 t:µs tiempo de relajación =50
t2|Límite de la coherencia|1/T_2 = 1/(2*T_1) + 1/T_phi|T_2 t:µs tiempo de coherencia; T_1 t:µs tiempo de relajación =50; T_phi t:µs tiempo de desfase puro =80
grover|Probabilidad de acertar con Grover|P = sin((2*k + 1)*asin(sqrt(M/N)))^2|P x:% probabilidad de acertar; k n veces que se repite =2; M n respuestas correctas =1; N n opciones en total =8
groverk|Cuántas veces repetir Grover|k = pi/4*sqrt(N/M)|k x repeticiones ideales, redondea hacia abajo; N n opciones en total =1024; M n respuestas correctas =1|Buena aproximación cuando N es mucho mayor que M.
qft|Precisión al estimar una fase|Dphi = 1/2^n|Dphi x paso más chico de la fase, en vueltas; n n qubits de precisión =4
fidel|Fidelidad de un circuito|F = (1 - e)^n|F x:% probabilidad de que nada falle; e x:% error por compuerta =0.1; n n número de compuertas =100
codigo|Código de repetición de tres|P_L = 3*p^2 - 2*p^3|P_L x:% error después de corregir; p x:% error de cada qubit =5|Sirve mientras p sea menor que 50 %.
surf|Error lógico de un código de superficie|P_L = A*(p/p_u)^((d + 1)/2)|P_L x error lógico; A x constante =0.1; p x:% error físico =0.1; p_u x:% umbral =1; d n distancia del código =5|Ley aproximada por debajo del umbral.
estados|Tamaño del estado de n qubits|N = 2^n|N n números que guarda el estado; n n qubits =10
holevo|Entropía de un qubit entrelazado|S = -(p*ln(p) + (1 - p)*ln(1 - p))/ln(2)|S x entropía, en bits; p x probabilidad del primer resultado =0.5`,
'Materiales':`
bragg|Ley de Bragg|n*lambda = 2*d*sin(theta)|theta an ángulo de Bragg, la mitad de 2θ; n n orden =1; lambda L:Å longitud de onda =1.5406; d L:Å distancia entre planos =3.135
dcub|Planos de un cristal cúbico|d = a/sqrt(h^2 + k^2 + l^2)|d L:Å distancia entre planos; a L:Å lado de la celda =5.431; h va~ índice h =1; k va~ índice k =1; l va~ índice l =1
dhex|Planos de un cristal hexagonal|1/d^2 = 4*(h^2 + h*k + k^2)/(3*a^2) + l^2/c^2|d L:Å distancia entre planos; a L:Å parámetro a =7.519; c L:Å parámetro c =20.72; h va~ índice h =3; k va~ índice k =0; l va~ índice l =0
scherrer|Tamaño de cristalito (Scherrer)|D = K*lambda/(beta*cos(theta))|D L:nm tamaño; K x factor de forma =0.9; lambda L:Å longitud de onda =1.5406; beta an ancho del pico a media altura =0.2; theta an ángulo de Bragg, la mitad de 2θ =14.2
densx|Densidad de un cristal|rho = Z*M/(NA*V)|rho de:g/cm³ densidad; Z n fórmulas por celda =8; M Mm:g/mol masa molar =28.0855; V Vo:Å³ volumen de la celda =160.2
bvs|Valencia de un enlace|s = exp((R_0 - d)/AAA)|s x valencia; R_0 L:Å largo de referencia =1.815; d L:Å largo del enlace =1.96
tolg|Factor de tolerancia de Goldschmidt|t = (r_A + r_X)/(sqrt(2)*(r_B + r_X))|t x factor de tolerancia; r_A L:Å radio del ion A =2.17; r_B L:Å radio del ion B =1.19; r_X L:Å radio del ion X =2.2|Entre 0.8 y 1 suele formarse la perovskita.
octa|Factor octaédrico|mu = r_B/r_X|mu x factor octaédrico; r_B L:Å radio del ion B =1.19; r_X L:Å radio del ion X =2.2
gapl|Gap y longitud de onda|E_g = hp*cl/lambda|E_g E:eV gap; lambda L:nm longitud de onda de absorción =1127
diodo|Corriente de una celda solar|J = J_L - J_0*(exp(qe*V/(n*kB*T)) - 1)|J j:mA/cm²~ corriente; J_L j:mA/cm² corriente por la luz =43; J_0 j:mA/cm² corriente de saturación =0.0000000003; V V~ voltaje =0.6; n x factor de idealidad =1; T T temperatura =298.15
voc|Voltaje de circuito abierto|V_oc = n*kB*T/qe*ln(J_L/J_0 + 1)|V_oc V voltaje de circuito abierto; n x factor de idealidad =1; T T temperatura =298.15; J_L j:mA/cm² corriente por la luz =43; J_0 j:mA/cm² corriente de saturación =0.0000000003
efic|Eficiencia de una celda solar|eta = J_sc*V_oc*FF/P_in|eta x:% eficiencia; J_sc j:mA/cm² corriente de corto circuito =43; V_oc V voltaje de circuito abierto =0.74; FF x:% factor de llenado =84; P_in In:mW/cm² luz que llega =100
caprate|Tiempo de carga o descarga|t = Q/I|t t:h tiempo; Q q:Ah capacidad =3; I i corriente =1.5
ebat|Energía de una batería|E = Q*V|E E:kWh energía; Q q:Ah capacidad =50; V V voltaje =3.7
nernst|Ecuación de Nernst|E = E_0 - Rg*T/(n*Fa)*ln(Q)|E V~ potencial; E_0 V~ potencial estándar =1.1; T T temperatura =298.15; n n electrones =2; Q x cociente de reacción =0.01
bv|Butler-Volmer|j = 2*j_0*sinh(Fa*eta/(2*Rg*T))|j j:mA/cm²~ corriente; j_0 j:mA/cm² corriente de intercambio =1; eta V:mV~ sobrepotencial =50; T T temperatura =298.15|Reacción de un electrón y simétrica.
arrh|Ley de Arrhenius|k = A*exp(-E_a/(Rg*T))|k am rapidez; A am factor de frecuencia =10000000000000; E_a Ea:kJ/mol energía de activación =50; T T temperatura =298.15
arrh2|Arrhenius entre dos temperaturas|ln(r) = E_a/Rg*(1/T1 - 1/T2)|r x cuántas veces más rápido; E_a Ea:kJ/mol energía de activación =50; T1 T temperatura fría =298.15; T2 T temperatura caliente =318.15
faradaym|Masa depositada (Faraday)|m = I*t*M/(n*Fa)|m m:g masa; I i corriente =2; t t:h tiempo =1; M Mm:g/mol masa molar =63.546; n n electrones por ion =2
difus|Tiempo de difusión|t = L^2/D|t t:s tiempo; L L:µm distancia =5; D nu coeficiente de difusión =0.00000000000001
msd|Difusión por el desplazamiento medio|D = r_2/(6*t)|D nu:cm²/s coeficiente de difusión; r_2 A2 desplazamiento cuadrático medio =30; t t:ps tiempo =10
hall|Densidad de portadores por efecto Hall|n = I*B/(qe*t*V_H)|n nV:1/cm³ portadores; I i:mA corriente =1; B B campo magnético =0.5; t L:µm grosor =500; V_H V:mV voltaje Hall =1
mefe|Masa efectiva por la curvatura de la banda|m_x = hb^2/C|m_x m:mₑ~ masa efectiva; C d2:eV·Å²~ curvatura d²E/dk² =30
young|Esfuerzo y deformación|sigma = Y*eps|sigma pr:MPa~ esfuerzo; Y pr:GPa módulo de Young =130; eps x:%~ deformación =0.1
london|Parámetro de Ginzburg-Landau|kappa = lambda/xi|kappa x κ; lambda L:nm profundidad de penetración =39; xi L:nm longitud de coherencia =38|Arriba de 0.707 el superconductor es de tipo II.
hc2|Campo crítico superior|B_c2 = hp/(4*pi*qe*xi^2)|B_c2 B campo crítico; xi L:nm longitud de coherencia =5
bcs|Gap superconductor (BCS)|Delta_0 = 1.764*kB*T_c|Delta_0 E:meV gap a 0 K; T_c T temperatura crítica =9.25
nvort|Vórtices en una muestra|N = 2*qe*B*A/hp|N x número de vórtices; B B:mT campo que entra =10; A A2u área =1`,
'Calor y fluidos':`
calor|Calor para cambiar la temperatura|Q = m*c*DT|Q E:kJ~ calor; m m masa =2; c ce calor específico =4186; DT dT~ cambio de temperatura =30
latente|Calor para cambiar de fase|Q = m*L_f|Q E:kJ calor; m m masa =0.5; L_f Lf:kJ/kg calor latente =334
mezcla|Temperatura de una mezcla|m1*c1*(T_f - T1) = m2*c2*(T2 - T_f)|T_f T:°C temperatura final; m1 m masa fría =1; c1 ce calor específico =4186; T1 T:°C temperatura fría =20; m2 m masa caliente =0.5; c2 ce calor específico =4186; T2 T:°C temperatura caliente =80|Sin perder calor hacia afuera.
fourier|Conducción de calor|P = k*A*DT/L|P P calor por segundo; k kt conductividad =0.6; A A área =10; DT dT diferencia de temperatura =15; L L:cm grosor =12
difter|Difusividad térmica|alpha = k/(rho*c)|alpha nu:mm²/s difusividad; k kt conductividad =401; rho de densidad =8960; c ce calor específico =385
tdif|Tiempo en que viaja el calor|t = L^2/alpha|t t tiempo aproximado; L L:cm distancia =5; alpha nu:mm²/s difusividad =116
convec|Convección|P = h*A*(T_s - T_a)|P P~ calor por segundo; h h coeficiente de convección =10; A A área =0.5; T_s T:°C temperatura de la superficie =60; T_a T:°C temperatura del aire =20
stefan|Radiación de un cuerpo caliente|P = eps*sigB*A*T^4|P P potencia; eps x emisividad =0.9; A A área =1; T T temperatura =500
wien|Ley de Wien|lambda = bW/T|lambda L:nm color más intenso; T T temperatura =5778
enfria|Enfriamiento de Newton|T = T_a + (T_0 - T_a)*exp(-t/tau)|T T:°C temperatura; T_a T:°C temperatura del aire =22; T_0 T:°C temperatura inicial =90; t t:min tiempo =10; tau t:min constante de tiempo =20
dilat|Dilatación|DL = alpha*L*DT|DL L:mm~ cambio de largo; alpha iK coeficiente de dilatación =0.000012; L L largo =10; DT dT~ cambio de temperatura =40
gas|Gas ideal|P*V = n*Rg*T|P pr:kPa presión; V Vo:L volumen =22.4; n mo cantidad de gas =1; T T temperatura =273.15
gas2|Un gas entre dos estados|P1*V1/T1 = P2*V2/T2|P2 pr:kPa presión al final; P1 pr:kPa presión al principio =101.325; V1 Vo:L volumen al principio =2; T1 T temperatura al principio =300; V2 Vo:L volumen al final =1; T2 T temperatura al final =350
adiab|Compresión sin perder calor|P2 = P1*(V1/V2)^gamma|P2 pr:kPa presión al final; P1 pr:kPa presión al principio =101.325; V1 Vo:L volumen al principio =1; V2 Vo:L volumen al final =0.1; gamma x cociente de calores, 1.4 en aire =1.4
carnot|Eficiencia de Carnot|eta = 1 - T_f/T_c|eta x:% eficiencia máxima; T_f T temperatura fría =300; T_c T temperatura caliente =800
entro|Entropía al expandir un gas|DS = n*Rg*ln(V2/V1)|DS S~ cambio de entropía; n mo cantidad de gas =1; V2 Vo:L volumen al final =2; V1 Vo:L volumen al principio =1|A temperatura constante.
ektemp|Energía de cada átomo|K = 3*kB*T/2|K E:meV energía cinética media; T T temperatura =300
vrms|Rapidez de los átomos de un gas|v = sqrt(3*kB*T/m)|v v rapidez cuadrática media; T T temperatura =300; m m:u masa de cada partícula =39.95
lj|Distancia preferida entre dos átomos|r = 2^(1/6)*sigma|r L:Å distancia de equilibrio; sigma L:Å tamaño del átomo =3.405|Con el potencial de Lennard-Jones.
hidrost|Presión a cierta profundidad|P = P_0 + rho*g*h|P pr:kPa presión; P_0 pr:kPa presión en la superficie =101.325; rho de densidad =1000; g a gravedad =9.81; h L profundidad =10
empuje|Empuje de Arquímedes|F_b = rho*g*V|F_b F fuerza de empuje; rho de densidad del fluido =1000; g a gravedad =9.81; V Vo:L volumen sumergido =2
flota|Qué parte queda sumergida|f = rho_o/rho_l|f x:% parte sumergida; rho_o de densidad del objeto =650; rho_l de densidad del líquido =1000
contin|Continuidad|A1*v1 = A2*v2|v2 v rapidez en la parte angosta; A1 A:cm² área ancha =10; v1 v rapidez en la parte ancha =1; A2 A:cm² área angosta =2
bernou|Ecuación de Bernoulli|P1 + rho*v1^2/2 + rho*g*h1 = P2 + rho*v2^2/2 + rho*g*h2|P2 pr:kPa presión en el punto 2; P1 pr:kPa presión en el punto 1 =150; rho de densidad =1000; v1 v rapidez en 1 =1; h1 L~ altura de 1 =0; v2 v rapidez en 2 =5; h2 L~ altura de 2 =0; g a gravedad =9.81|Sin viscosidad.
torri|Rapidez con que sale el agua|v = sqrt(2*g*h)|v v rapidez de salida; g a gravedad =9.81; h L altura del agua sobre el agujero =1
reyn|Número de Reynolds|Re = U*D/nu|Re x número de Reynolds; U v rapidez =1; D L:cm tamaño =5; nu nu:mm²/s viscosidad cinemática =1
strou|Remolinos por segundo|f = St*U/D|f f frecuencia de los remolinos; St x número de Strouhal, cerca de 0.2 =0.2; U v rapidez =10; D L:cm tamaño =2
stokes|Caída lenta en un líquido (Stokes)|v = 2*(rho_s - rho_f)*g*r^2/(9*mu)|v v:cm/s~ rapidez; rho_s de densidad de la bolita =7850; rho_f de densidad del líquido =1260; g a gravedad =9.81; r L:mm radio =1; mu vi viscosidad =1.4|Con número de Reynolds menor que 1.
poise|Flujo por un tubo (Poiseuille)|Q = pi*r^4*DP/(8*mu*L)|Q cau:L/min caudal; r L:mm radio =5; DP pr diferencia de presión =1000; mu vi:mPa·s viscosidad =1; L L largo =2`,
'Gravedad':`
gnewton|Gravitación universal|F = G*m1*m2/r^2|F F fuerza; m1 m:M⊕ masa 1 =1; m2 m masa 2 =70; r L:km distancia entre centros =6371
gsup|Gravedad en la superficie|g = G*M/R^2|g a gravedad; M m:M⊕ masa =1; R L:km radio =6371
kepler3|Tercera ley de Kepler|P^2 = 4*pi^2*a^3/(G*(m1 + m2))|P t:días periodo; a L:ua separación media =1; m1 m:M☉ masa 1 =1; m2 m:M☉ masa 2 =0
vcirc|Rapidez de una órbita circular|v = sqrt(G*M/r)|v v:km/s rapidez; M m:M⊕ masa del centro =1; r L:km distancia al centro =6771
vesc|Velocidad de escape|v = sqrt(2*G*M/R)|v v:km/s velocidad de escape; M m:M⊕ masa =1; R L:km distancia al centro =6371
visviva|Rapidez en cualquier punto de la órbita|v = sqrt(G*M*(2/r - 1/a))|v v:km/s rapidez; M m:M☉ masa del centro =1; r L:ua distancia en ese momento =1; a L:ua semieje mayor =1
orbr|Distancia en una órbita|r = a*(1 - e^2)/(1 + e*cos(nu))|r L:ua distancia; a L:ua semieje mayor =1; e x excentricidad =0.0167; nu an posición en la órbita =0
perih|Distancia más cercana y excentricidad|q = a*(1 - e)|q L:ua distancia más cercana; a L:ua semieje mayor =17.8; e x excentricidad =0.967
eorb|Energía de una órbita|E = -G*M*m/(2*a)|E E~ energía total; M m:M⊕ masa del centro =1; m m masa del satélite =1000; a L:km semieje mayor =6771
baric|Distancia al centro de masa|r1 = a*m2/(m1 + m2)|r1 L:ua distancia del cuerpo 1 al centro de masa; a L:ua separación =1; m2 m:M☉ masa 2 =0.5; m1 m:M☉ masa 1 =1
hill|Esfera de Hill|r_H = a*(m/(3*M))^(1/3)|r_H L:km hasta dónde manda el planeta; a L:ua distancia a la estrella =1; m m:M⊕ masa del planeta =1; M m:M☉ masa de la estrella =1
roche|Límite de Roche|d = 2.44*R*(rho_M/rho_m)^(1/3)|d L:km distancia a la que se rompe un satélite; R L:km radio del planeta =60268; rho_M de densidad del planeta =687; rho_m de densidad del satélite =1000
virial|Rapidez típica en un cúmulo|sigma = sqrt(G*M/(6*R))|sigma v:km/s dispersión de velocidades; M m:M☉ masa del cúmulo =100000; R L:a.l. radio de media masa =15|Aproximada: una sola dirección.
peters|Tiempo para chocar por ondas gravitacionales|t = 5*cl^5*a^4/(256*G^3*m1*m2*(m1 + m2))|t t:años tiempo; a L:km separación =2000000; m1 m:M☉ masa 1 =1.4; m2 m:M☉ masa 2 =1.4|Órbitas circulares.`,
'Relatividad':`
dilt|Dilatación del tiempo|Dt = Dt_0/sqrt(1 - v^2/cl^2)|Dt t tiempo que ve el de afuera; Dt_0 t tiempo del que viaja =1; v v:c rapidez =0.8
contr|Contracción de la longitud|L = L_0*sqrt(1 - v^2/cl^2)|L L largo que ve el de afuera; L_0 L largo en reposo =10; v v:c rapidez =0.8
sumav|Suma de velocidades|u = (v + w)/(1 + v*w/cl^2)|u v:c~ velocidad que ve el de afuera; v v:c~ velocidad de la nave =0.6; w v:c~ velocidad dentro de la nave =0.6
emc|Energía en reposo|E = m*cl^2|E E energía; m m:g masa =1
etot|Energía, momento y masa|E^2 = (p*cl)^2 + (m*cl^2)^2|E E:MeV energía total; p p:MeV/c momento =1; m m:mₑ masa =1
dopr|Doppler de la luz|f_o = f*sqrt((1 + b)/(1 - b))|f_o f:THz frecuencia que se ve; f f:THz frecuencia emitida =500; b x~ rapidez entre c, positiva si se acerca =0.1
rsch|Radio de un agujero negro|R_s = 2*G*M/cl^2|R_s L:km radio de Schwarzschild; M m:M☉ masa =10
rkerr|Horizonte con giro|r_h = G*M/cl^2*(1 + sqrt(1 - a^2))|r_h L:km radio del horizonte; M m:M☉ masa =10; a x~ giro a/M =0.9
fotonesf|Órbita de la luz|r_f = 3*G*M/cl^2|r_f L:km radio de la órbita de los fotones; M m:M☉ masa =10|Sin giro.
sombra|Tamaño de la sombra|alpha = 2*sqrt(27)*G*M/(cl^2*D)|alpha as ancho de la sombra visto desde la Tierra; M m:M☉ masa =6500000000; D L:Mpc distancia =16.8|Sin giro. El ejemplo es M87*.
isco|Última órbita estable|r = 6*G*M/cl^2|r L:km radio; M m:M☉ masa =10|Sin giro.
dilg|Tiempo cerca de una masa|Dt = Dt_0/sqrt(1 - 2*G*M/(r*cl^2))|Dt t tiempo lejos; Dt_0 t tiempo cerca =1; M m:M☉ masa =10; r L:km distancia al centro =60|Quieto, sin giro.
precm|Precesión del perihelio|Dphi = 6*pi*G*M/(a*(1 - e^2)*cl^2)|Dphi as giro de la órbita en cada vuelta; M m:M☉ masa =1; a L:ua semieje mayor =0.3871; e x excentricidad =0.2056|Lejos del agujero o de la estrella. El ejemplo es Mercurio.
deflex|Desviación de la luz|alpha = 4*G*M/(cl^2*b)|alpha as ángulo; M m:M☉ masa =1; b L:km distancia a la que pasa =696340
hawk|Temperatura de Hawking|T = hb*cl^3/(8*pi*G*M*kB)|T T temperatura; M m:M☉ masa =10
eddin|Límite de Eddington|L = 4*pi*G*M*mpr*cl/s_T|L P luminosidad máxima; M m:M☉ masa =10; s_T A área de Thomson =0.000000000000000000000000000066524587
chirp|Masa de chirrido|M_c = (m1*m2)^(3/5)/(m1 + m2)^(1/5)|M_c m:M☉ masa de chirrido; m1 m:M☉ masa 1 =36; m2 m:M☉ masa 2 =29
fgw|Frecuencia de las ondas gravitacionales|f = sqrt(G*M/a^3)/pi|f f frecuencia de la onda; M m:M☉ masa total =65; a L:km separación =800|El doble de la frecuencia de la órbita, según Kepler.
hgw|Tamaño de una onda gravitacional|h = 4*(G*M_c)^(5/3)*(pi*f)^(2/3)/(cl^4*D)|h x estiramiento; M_c m:M☉ masa de chirrido =28; f f frecuencia =100; D L:Mpc distancia =410`};
const E=Ecu,X=E.UN,add=(k,d,...u)=>X[k]={d,u:u.map(x=>typeof x==='string'?[x,1]:x)};
add('Rm',[3,1,-3,-2,0,0],'Ω·m');add('Rn',[0,0,0,0,0,0],'');add('muB',[2,0,0,1,0,0],['μB',9.2740100783e-24],'J/T');add('gB',[-1,1,-2,-1,0,0],'T/m');add('wM',[0,0,-1,0,0,0],['×2π MHz',2*Math.PI*1e6],['rad/µs',1e6]);add('A2',[2,0,0,0,0,0],['Å²',1e-20],['nm²',1e-18]);add('A2u',[2,0,0,0,0,0],['µm²',1e-12],['mm²',1e-6]);add('nV',[-3,0,0,0,0,0],'1/m³',['1/cm³',1e6]);add('iK',[0,0,0,0,-1,0],'1/K');add('cau',[3,0,-1,0,0,0],'m³/s',['L/min',1e-3/60],['L/s',1e-3]);add('as',[0,0,0,0,0,0],['segundos de arco',Math.PI/648000],['µas',Math.PI/648e9],['°',Math.PI/180]);
const L=[],by={};for(const g in T)for(const r of T[g].trim().split('\n')){let c=r.split('|');if(c.length>5||/⟩/.test(r)){const m=r.match(/^([^|]*)\|([^|]*)\|([^|]*)\|([^]*)$/);c=[m[1],m[2],m[3],m[4],'']}const[id,n,e,v,nota]=c,V={},o={id:by[id]?id+'2':id,g,n,e,nota:nota||'',V,eq:E.lee(e)};for(const s of v.split(';')){const m=s.trim().match(/^(\S+) ([A-Za-z0-9]+)(~?)(?::(\S+?))?(~?) (.+?)(?: =(-?[\d.]+))?$/);if(!m)throw Error('letra mal escrita: '+s+' en '+id);const u=X[m[2]];if(!u)throw Error('tipo '+m[2]+' en '+id);const i=m[4]?u.u.findIndex(q=>q[0]===m[4]):0;if(i<0)throw Error('unidad '+m[4]+' en '+id);V[m[1]]={k:m[2],s:!!(m[3]||m[5]),u:i,n:m[6],v:m[7]===undefined?null:+m[7]}}o.sol=Object.keys(V).find(k=>V[k].v===null);L.push(o);by[o.id]=o}
return{L,by}})();
if(typeof module!=='undefined')module.exports=Formulas;
