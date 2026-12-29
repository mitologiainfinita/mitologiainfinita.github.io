// Filmoteca. Para sumar un video nuevo: copia una línea, cambia el código de YouTube (lo que va después de v=),
// el tema, el título, la mitología y la duración, y ejecuta  node construir.mjs
export const canal = { youtube:'https://www.youtube.com/@mitologiainfinitaar', facebook:'https://www.facebook.com/profile.php?id=61583544827387' };
export const estreno = { id:'Ru4OefCzshc', fecha:'2026-12-30', dia:'30 de diciembre' };
export const largos = [
{id:'Ru4OefCzshc',tema:'Perséfone',t:'La reina que decidía quién volvía de la muerte',c:'griega',img:'m-persefone',moneda:true,estreno:true},
{id:'FjvapnPfrAs',tema:'Freyja',t:'Pasó cuatro noches con cuatro enanos por un collar',c:'nordica',dur:'23:01',img:'freyja'},
{id:'J01R7OBv2Fg',tema:'Odín y la Cacería Salvaje',t:'El jinete que nadie quería cruzarse en invierno',c:'nordica',dur:'11:32',img:'r-jinete'},
{id:'CODvmy8CoPI',tema:'Orfeo e Izanagi',t:'Dos hombres descendieron al inframundo por amor',c:'griega',c2:'japonesa',dur:'7:23',img:'izanagi',tinta:true},
{id:'bgwgpTtCMLE',tema:'Atenea contra Poseidón',t:'El olivo que decidió el destino de Atenas',c:'griega',dur:'25:01',img:'atenea',figura:true},
{id:'BebpXrmsugQ',tema:'Eros y Psique',t:'La mujer que desafió a Afrodita por amor',c:'griega',dur:'15:01'},
{id:'HAJcaYyGLJ0',tema:'Ragnarök',t:'La batalla que acabó con los dioses nórdicos',c:'nordica',dur:'32:33',img:'surt',foto:true},
{id:'qIh6rC25ozg',tema:'Hefesto, Afrodita y Ares',t:'Hefesto los atrapó juntos y llamó a los dioses',c:'griega',dur:'17:11',img:'m-hefesto',moneda:true},
{id:'kWEx7g4wrpE',tema:'Atalanta',t:'Si ganabas la carrera, te casabas con ella. Si perdías, morías',c:'griega',dur:'20:20'},
{id:'CNbCCRo1gMw',tema:'Adonis',t:'El amor prohibido que enfrentó a Afrodita y Perséfone',c:'griega',dur:'13:01',img:'m-afrodita',moneda:true},
{id:'WIFdd6ytQpo',tema:'Belerofonte y Pegaso',t:'El héroe que quiso volar hasta el Olimpo',c:'griega',dur:'13:01',img:'pegaso'},
{id:'NF-uGWNzqQo',tema:'Jasón y los Argonautas',t:'El robo del Vellocino de Oro',c:'griega',dur:'15:18',img:'jason'},
{id:'tv6TpqJ9BVA',tema:'Isis y Osiris',t:'Cómo trajo Isis a Osiris de vuelta de la muerte',c:'egipcia',dur:'10:10',img:'isis',figura:true},
{id:'XCTp17nUomU',tema:'Perseo y Medusa',t:'La historia completa',c:'griega',dur:'19:14',img:'gorgonas'},
{id:'I9KbPKPzUpY',tema:'Del caos a Seth',t:'La mitología egipcia desde el origen',c:'egipcia',dur:'5:02',img:'pesaje'},
{id:'IjC9aE1cG1E',tema:'Teseo y el Minotauro',t:'Venció al monstruo, pero olvidó una promesa',c:'griega',dur:'7:40',img:'teseo'},
{id:'bL4hhfgmr68',tema:'La guerra de Troya',t:'La batalla entre dioses y héroes de la antigua Grecia',c:'griega',dur:'17:13',img:'troya',tinta:true},
{id:'66h1pDkQpMo',tema:'La canción de Medusa',t:'La tragedia detrás de la gorgona, cantada',c:'griega',dur:'3:11',img:'perseo',figura:true,cerca:true},
{id:'FlyTWSHaUTU',tema:'La manzana',t:'La fruta que desató una guerra',c:'griega',dur:'2:07'},
{id:'zyZE5rWwiyo',tema:'Caronte',t:'El barquero que ningún muerto podía evitar',c:'griega',dur:'2:09',img:'caronte',foto:true},
{id:'EMMi7q46Jto',tema:'Medusa',t:'De la maldición de Atenea al destino con Perseo',c:'griega',dur:'3:27'},
{id:'pD-spKYREVc',tema:'La noche de Medusa',t:'La noche que cambió su destino',c:'griega',dur:'1:01'},
{id:'TAwgum0NzxE',tema:'Artemisa',t:'La diosa que eligió su propio destino',c:'griega',dur:'1:08',img:'m-artemisa',moneda:true},
{id:'0-t4YhORmDU',tema:'La mujer estoica',t:'No se rompe',c:'otros',dur:'7:39'},
];
export const cortos = [
{id:'ZrE74dox6Vo',t:'Pan y Siringa: la ninfa que se volvió música'},
{id:'3hT6C3O9mPA',t:'Hércules contra la furia de Hera'},
{id:'vzuXha4_JAw',t:'Glauco probó una hierba y se convirtió en dios del mar'},
{id:'ubvemhTL_lk',t:'Ícaro, el joven que voló demasiado alto'},
{id:'ph3BFP3ejmk',t:'El escudo de Atenea que aterrorizaba a sus enemigos'},
{id:'RWZJBJfnALw',t:'La manzana de la discordia'},
{id:'X1OYFF9YXkY',t:'Cronos, el titán que devoró a sus hijos'},
{id:'DP4iRiZrBiU',t:'Apolo y Dafne, el amor que no pudo alcanzar'},
{id:'EzvPXtZeMJs',t:'Perseo en busca de las ninfas'},
{id:'Ya6UeeocJto',t:'Perséfone y las semillas de granada'},
{id:'lVXnpOwo3Kw',t:'Hades se lleva a Perséfone'},
{id:'llFyldw1aHk',t:'Hefesto contra Atenea'},
];
export const series = [
{id:'heracles',nombre:'Heracles',c:'griega',caps:[
 ['dizl-b-Hu-U','La diosa que lo condenó a doce misiones imposibles'],['LtJ3v5cq_Eo','El león que ningún arma podía herir'],['dey8VbB8cxk','Le cortas una cabeza y le salen dos'],['GOgPAe1YQTM','Un año persiguiendo a la cierva de oro'],['zCmjRTxe_5E','Desvió dos ríos para limpiar un establo'],['XdZUR_EMYEs','Tomó a un toro furioso por los cuernos'],['MlWF1c_v1mU','Una mentira de Hera desató una guerra'],['OmCf3d8ri-E','Un gigante de tres cuerpos y seis brazos'],['q1aMuOS-d3Q','Cargó el cielo entero sobre sus hombros'],['UMIulmbfPfY','Bajó al inframundo y venció a Cerbero sin armas']]},
{id:'perseo-medusa',nombre:'Perseo y Medusa',c:'griega',caps:[
 ['1o2wkq1LTSU','Encerró a su hija por miedo a un bebé que no existía'],['2_zeV7RHr44','Medusa no nació monstruo'],['hK9PHnNuqyo','Una mirada y te volvías piedra'],['2DJNoxLrWjs','El rey que pidió la cabeza de Medusa como regalo'],['KTsm_tce6ZQ','Los dioses le dieron un escudo espejo'],['-JNdkA_ZMUg','Tres ancianas con un solo ojo'],['JNUp1b7Z3xQ','Entró a la cueva de Medusa sin mirarla'],['jJPIXA8kCzA','De Medusa nació Pegaso'],['dDqQiNjYByw','Convirtió a un titán en montaña'],['NQnruN6_q-c','La profecía se cumplió con un disco']]},
{id:'argonautas',nombre:'Jasón y los Argonautas',c:'griega',caps:[
 ['d82Ose31s-A','Le temía a un hombre con una sola sandalia'],['x1LRX3RwbdE','Los héroes más fuertes de Grecia en un solo barco'],['mJRTQQF4jK4','En esa isla no había hombres'],['y0R6P4QQmzg','Un rey ciego no podía comer'],['Rz0cakXDX3s','Una paloma les abrió un instante entre dos montañas'],['A5D1-Djm7kc','El rey no negó el vellocino. Sonrió'],['ewGfwDe8kKU','Una hechicera traicionó a su padre'],['u0NNVGgFg5Y','El fuego no lo quemó'],['VAgjZ8qmq0g','El dragón jamás había cerrado los ojos'],['OtIU5BVUCgw','Trajo el vellocino y el rey igual no le dio el trono']]},
{id:'egipto',nombre:'Mitología egipcia',c:'egipcia',caps:[
 ['GUUyHT0J88s','Así nació el mundo según los egipcios'],['DJlRpYH7p0Y','Los amantes que Ra separó'],['FEuJZxlLyLs','Thot le robó cinco días a la Luna'],['q7fekk7QO7Y','El hermano que odiaba su luz'],['pN1-CWou15I','Un regalo hecho a la medida de su víctima'],['t5YK2pk2dvI','Lo encerró vivo y le robó el trono']]},
];
