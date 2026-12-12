# Slide order. Each entry is (file in slides/ without .html, section kicker or None).
S1,S2,S3,S4,S5,S6='01 LA NEURONA ARTIFICIAL','02 BACKPROPAGATION','03 FUNCIONES DE ACTIVACIÓN','04 EL GRADIENTE SE DESVANECE','05 APROXIMACIÓN UNIVERSAL','06 SÍNTESIS'
ORDER=[('bienvenida',None),('referencias',None),
 ('seccion_1',None)]+[(x,S1) for x in 'McCulloch_y_Pitts AND_OR_NOT separabilidad XOR_dos_capas limitacion perceptron XOR_no_separable XOR_en_3D arquitectura_XOR capas_ocultas invierno'.split()]+\
 [('seccion_2',None)]+[(x,S2) for x in 'funcion grafo forward_1 forward_2 forward_3 forward_4 backward_1 backward_2 backward_3 backward_4 backpropagation complejidad'.split()]+\
 [('seccion_3',None)]+[(x,S3) for x in 'todo_es_lineal escalon XOR_con_escalon sigmoide salto_a_rampa_3D binario_a_espectro doblar_cortar_desdoblar tanh espirales'.split()]+\
 [('seccion_4',None)]+[(x,S4) for x in 'el_gradiente_se_desvanece primeras_capas relu relu_barras muerte_red variantes_relu residual_1 residual_2 residual_3 bn_1 bn_2 bn_3 inicializacion'.split()]+\
 [('seccion_5',None)]+[(x,S5) for x in 'teorema uat_significa uat_pulso uat_pulsos uat_leshno lo_que_si_dice lo_que_no_dice prof_0 prof_0b prof_1'.split()]+\
 [('seccion_6',None)]+[(x,S6) for x in 'linea_de_tiempo lo_que_viene'.split()]
