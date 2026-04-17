from flask import Flask, redirect, url_for, jsonify, render_template,request,session
from werkzeug.security import check_password_hash , generate_password_hash
import sqlite3
import secrets
def estaLogado():
    """funcao para me auxiliar a consultar se o usuario tem session para acesso.Se estiver retorna True caso contrario retorna False"""
    if 'usuario'not in session:
        return False
    return True

def pegarId():
    """funcao que me ajdua a automatizar o processo de pegar o id do usario  OBS: retorna o id do usario """
    return session['id']
def  calcular_medias(dados):
    disciplinas ={}
    for nome,nota in dados:
        if nome not in disciplinas:
            disciplinas[nome] = {
                "soma":0,
                'total':0
            }
        disciplinas[nome]['soma'] +=nota
        disciplinas[nome]['total'] +=1
    #calculando as medias
    medias = {}
    for nome in disciplinas:
        soma = disciplinas[nome]['soma']
        total = disciplinas[nome]['total']
        medias[nome] = round(soma/total,2)
    return medias

app = Flask(__name__)
app.secret_key =secrets.token_hex(32)
@app.route('/')
def home():
    return render_template("index.html")
@app.route('/cadastro', methods=["GET","POST"])
def cadastrar():
    if request.method == "GET":
        return render_template("cadastro.html")
    data = request.get_json()or {}
    nome = data.get('nome',"").strip()
    email = data.get('email',"").strip()
    genero = data.get('genero',"").strip()
    classe = data.get('classe',"").strip()
    senha = data.get('senha',"").strip()
    if not nome or not email or not classe or not senha:
        return jsonify({
            'status': 'error',
            "message":'Preencha bem os campos!'
        }),400
    senha_hash = generate_password_hash(senha)
    try:
        conn= sqlite3.connect('usuarios.db')
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO usuarios(nome , email ,genero, classe , senha)VALUES(?,?,?,?,?)",(nome,email,genero,classe, senha_hash)
        )
        conn.commit()
        return jsonify({
        'status':'ok',
        'message':"Cadastrado com sucesso!",
        'link': url_for('login')
    })
    except Exception as erro:
        return jsonify({
            'status':'error',
            'message':str(erro)
        }),500
    finally:
        conn.close()
    

@app.route('/login',methods=["GET","POST"])
def login():
    if request.method== 'GET':
        return render_template('login.html')
    data =request.get_json() or {}
    email = data.get('nome',"").strip()
    senha = data.get('senha',"").strip()
    if not email or not senha:
        return jsonify({
            'status':"error",
            "message":"Preencha todos os campos!"
        }),400
    try:
        conn = sqlite3.connect('usuarios.db')
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM usuarios WHERE email = ?',(email,))
        user = cursor.fetchone()
        conn.commit()
        if not user:
            return jsonify({
                'status':'error',
                'message':'Credenciais Invalidas!'
            }),403
        senha_hash = user[5]  #pegando a senha do usuario
        if check_password_hash(senha_hash,senha):               #testando se a senha no banco de dados == a digitada pelo user
            session['id'] = user [0]                            # pegado o id do usuario
            session['usuario'] = user[1]                        # nome do usuario        
            return jsonify({
                "status": 'ok',
                'message':"Acesso Permitido!",
                'link':url_for('Home')
                })
        return jsonify({
            'status':'error',
            'message':'Credenciais Invalidas!'
        }),403
           
    except Exception as error:
        return jsonify({
            "status":"error",
            "message":str(error)
        }), 500
    finally:
        conn.close()

@app.route('/home/api')
def homeapi():
    if estaLogado():
        return jsonify({
            "status":"ok",
            'nome':session['usuario']
        })
    return jsonify({
        "status":'error',
        'message':'Acesso n Autorizado!'
    }),403

@app.route('/home',methods=["GET","POST"])
def Home():
    if request.method == "GET":
        if estaLogado():
            return render_template('home.html')
        return redirect(url_for('login'))

@app.route('/disciplinas',methods=["GET","POST"])
def disciplinas():
    if estaLogado():
        if request.method == "GET":
            return render_template('disciplinas.html')
        data = request.get_json() or {}
        nome_disciplina = data.get('disc',"").strip()
        id = pegarId()
        if not nome_disciplina:
            return jsonify({
                'status':'error',
                'message':"Insira o nome da Disciplinas, Por Favor!"
            })
        try:
            conn = sqlite3.connect('usuarios.db')
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO disciplinas(nome_disciplina,id_user) VALUES(?,?)",(nome_disciplina,id)
            )
            conn.commit()
            return jsonify({
                'status':"ok",
                "message":'Disciplina Adicionada com sucesso!'
            })        
        except Exception as error:
            return jsonify ({
                'status':'error',
                "message":str(error)

            })
        finally:
            conn.close()
    return redirect(url_for('login'))
        
@app.route('/disciplinas/api')
def disciplinas_api():
    if not estaLogado():
        return jsonify({
            'status':'error',
            "message":"Acesso n Autorizado!"
        }),403
    try:
        id_user = pegarId()
        conn = sqlite3.connect('usuarios.db')
        cursor = conn.cursor()
        cursor.execute(
            "SELECT nome_disciplina FROM disciplinas WHERE id_user = ?",(id_user,)
        )
        disciplinas = cursor.fetchall()
        disciplina = []
        if disciplinas:
            for disc in disciplinas:
                disciplina.append(disc[0])
        return jsonify({
            'status':'ok',
            'disciplinas':disciplina
        })
    except Exception as error:
        return jsonify({
            'status':'error',
            'message':str(error)
        })
    finally:
        conn.close()
@app.route('/disciplinas/deletar',methods=["DELETE"])
def deletar_disciplina():
    if not estaLogado():
        return jsonify({
                "status":'error',
                "message":"Acesso n Autorizado!"
            }),403
    id_user = pegarId()
    data = request.get_json() or {}
    nome_disciplina = data.get('nome',"").strip()
    if not nome_disciplina:
        return jsonify({
            'status':"error",
            "message":"Insira nome de uma Disciplina!"
        }),400
    try:
        conn = sqlite3.connect('notas.db')
        cursor = conn.cursor()
        cursor.execute(
            'DELETE FROM notas WHERE id_user = ? AND nome_displina_nota = ?',(id_user,nome_disciplina)
        )
        conn.commit()
        conn = sqlite3.connect('usuarios.db')
        cursor = conn.cursor()
        cursor.execute(
            "DELETE FROM disciplinas WHERE id_user = ? AND nome_disciplina = ?",(id_user,nome_disciplina)
        )
        conn.commit()
        return jsonify({
            'status':'ok',
            "message":'nota apagada com sucesso'
        })
    except Exception as error:
        return jsonify({
            'status':'error',
            'message':str(error)
        }),500
    finally:
        conn.close()

@app.route('/configuracoes', methods=["GET","POST"])
def configuracoes():
    if not estaLogado():
        return redirect(url_for('login'))

    if request.method == "GET":
        return render_template('configuracoes.html')

    data = request.get_json() or {}
    id_user = pegarId()

    campos = {}
    if data.get('nome', '').strip():
        campos['nome'] = data['nome'].strip()
    if data.get('email', '').strip():
        campos['email'] = data['email'].strip()
    if data.get('senha', '').strip():
        campos['senha'] = generate_password_hash(data['senha'].strip())
    if data.get('classe', '').strip():
        campos['classe'] = data['classe'].strip()

    if not campos:
        return jsonify({'status': 'ok', 'message': 'Nenhum dado atualizado'})

    try:
        conn = sqlite3.connect('usuarios.db')
        cursor = conn.cursor()

        set_clause = ', '.join([f"{k} = ?" for k in campos.keys()])
        valores = list(campos.values())
        valores.append(id_user)

        cursor.execute(f"UPDATE usuarios SET {set_clause} WHERE id = ?", valores)
        conn.commit()
        session.clear()
        return jsonify({'status': 'ok', 'message': 'Alteração feita com sucesso!'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        conn.close()

@app.route('/delete/api',methods=["DELETE"])
def deletarUsuario():
    if estaLogado():
        id = pegarId()
        try:
            conn = sqlite3.connect('notas.db')
            cursor = conn.cursor()
            cursor.execute(
                "DELETE FROM notas WHERE id_user = ?",(id,)
            )
            conn.close()
            conn= sqlite3.connect('usuarios.db')
            cursor = conn.cursor()
            cursor.execute(
                "DELETE FROM usuarios WHERE id =?",(id,)
            )
            cursor.execute(
                "DELETE  FROM disciplinas WHERE id_user = ?",(id,)
            )
            conn.commit()
            return jsonify({
                "status":'ok',
                "message": "Conta Deletada com sucesso!",
                "link": url_for('cadastrar')
            })
        except Exception as error:
            return jsonify({
                'status': 'error',
                "message":str(error)
            }),500
        finally:
            conn.close()
    return jsonify({
        "status":'error',
        "message":"Acesso n Autorizado!"
    }),403

@app.route('/nota/api',methods=["POST"])
def nota_api():
    if not estaLogado():
        return jsonify({
                "status":'error',
                "message":"Acesso n Autorizado!"
            }),403
    id_user = pegarId()
    data = request.get_json() or {}
    nome_disciplina = data
    if not nome_disciplina or nome_disciplina =="":
        return jsonify({
                "status":'error',
                "message":"Acesso n Autorizado!"
            }),400
    try:
        conn= sqlite3.connect('notas.db')
        cursor= conn.cursor()
        cursor.execute(
            "SELECT nota FROM notas WHERE id_user = ? AND nome_displina_nota = ?",(id_user,nome_disciplina)
        )
        notas = cursor.fetchall()
        conn.commit()
        if not notas:
            return jsonify({
                'status':'error',
                'message':'Nenhuma nota Encontrada!'
            })
        todas_notas = []
        for nota in notas:
            todas_notas.append(nota[0])
        soma = 0
        for nota in todas_notas:
            soma += nota
        media = soma /len(todas_notas)
        return jsonify({
            'status':'ok',
            'media':f'{media:.1f}'
        })
    except Exception as error:
        return jsonify({
            'status':'error',
            'message':str(error)
        }),500

@app.route('/notas/api',methods=['GET',"POST"])
def notas_api():
    if not estaLogado():
         return jsonify({
                "status":'error',
                "message":"Acesso n Autorizado!"
            }),403
    if request.method == "GET":
        try:
            id_user = pegarId()
            conn= sqlite3.connect('notas.db')
            cursor = conn.cursor()
            cursor.execute(
                "SELECT nota FROM notas WHERE id_user = ?",(id_user,)
            )
            notas = cursor.fetchall()
            if not notas :
                return jsonify({
                    'status':'error',
                    'message':'nenhuma nota encontrada'
                })
            todas_notas = []
            soma = 0
            estado= ""
            for nota in notas:
                todas_notas.append(nota[0])
                soma += nota[0]
            media = soma / len(todas_notas)
            if media == 20 or media >=19:
                estado= "Perfeito"
            elif media <=19 and media >=17.5:
                estado = 'Excelente'
            elif media<=17 and media >=14.5:
                estado = "Muito Bom"
            elif media<= 14 and media >=12.5:
                estado = "Bom"
            elif media <=12 and media >=9.5:
                estado = 'Abaixo do Ideal'
            else:
                estado = "Precisas de mais foco"
            return jsonify({
                'status':"ok",
                'media': f'{media:.1f}',
                'estado': estado
            })
        except Exception as error:
            return jsonify({
                'status':'error',
                'message': str(error)
            }),500
        finally:
            conn.close()
    data = request.get_json() or {}
    nota =int( data.get('nota',"").strip())
    nome_disciplina = data.get('nome',"").strip()
    if not nota or type(nota) != int or not nome_disciplina:
        return jsonify({
            'status':'error',
            'message':'Insira uma nota Valida com o nome da Disciplina'
        }),400
    id_user = pegarId()
    try:
        conn = sqlite3.connect('notas.db')
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO notas(nota,id_user,nome_displina_nota) VALUES(?,?,?)",(nota,id_user,nome_disciplina)
        )
        conn.commit()
        return jsonify({
            'status':'ok',
            'message':"Nota salva com sucesso!"
        })
    except Exception as error:
        return jsonify({
            'status':'erro',
            'message':str(error)
        }),500
    finally:
        conn.close()

@app.route('/disciplinas/medias/api')
def medias_disciplinas_api():
    if not estaLogado():
        return jsonify({'status': 'error'}), 403
    
    id_user = pegarId()
    try:
        conn = sqlite3.connect('notas.db')
        cursor = conn.cursor()
        # Busca a média agrupada por disciplina
        cursor.execute("""
            SELECT nome_displina_nota, AVG(nota) 
            FROM notas 
            WHERE id_user = ? 
            GROUP BY nome_displina_nota
        """, (id_user,))
        
        resultados = cursor.fetchall()
        # Transforma em um dicionário: {'Matemática': 15.5, ...}
        medias = {nome: round(media, 1) for nome, media in resultados}
        
        return jsonify({
            'status': 'ok',
            'medias': medias
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        conn.close()

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

@app.route('/z_admin')
def loginAdmin():
    return render_template('admin.html')

if __name__ == "__main__":
    app.run(debug=True)