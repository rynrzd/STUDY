"""Exécuter des cas disciplinaires réels, sans réseau ni paquet tiers.

L'entrée JSON est le catalogue NSI public courant exporté par Node.
Les exemples Python et SQL sont indépendants du code d'assemblage du catalogue.
Ce contrôle est un échantillon de corrections, pas une validation professorale.
"""
import json
import sqlite3
import sys
from collections import deque

exercices = {e["id"]: e for e in json.load(sys.stdin)}
controles = []


def verifier(chapitre, cle, observe, attendu, fragment):
    identifiant = f"{chapitre}-revision-nsi-{cle}"
    exercice = exercices[identifiant]
    assert observe == attendu, (identifiant, observe, attendu)
    assert fragment in exercice["correction"], (identifiant, "correction désynchronisée")
    controles.append({"exercice": identifiant, "observe": observe, "attendu": attendu, "reussi": True})


a = 4
b = a + 2
a = 9
verifier("nsi-algorithmique", "affectations", [a, b], [9, 6], "b = 6")
x = 7
if x > 5:
    x -= 5
if x < 5:
    x += 10
verifier("nsi-algorithmique", "branches", x, 12, "12")
a, b = 3, 8
temporaire = a
a = b
b = temporaire
verifier("nsi-algorithmique", "echange", [a, b], [8, 3], "b = 3")
t = [-8, -3, -11]
maximum = t[0]
for valeur in t[1:]:
    if valeur > maximum:
        maximum = valeur
verifier("nsi-algorithmique", "maximum", maximum, -3, "donne -3")
verifier("nsi-algorithmique", "specification", sorted(set([9, 9, 5]), reverse=True)[1], 5, "résultat est 5")

t = [2, 5]
t.append(8)
t[0] = 4
verifier("nsi-structures", "mutation", [t, len(t)], [[4, 5, 8], 3], "[4, 5, 8]")
d = {"titre": "Atlas", "annee": 2020}
d["annee"] = 2024
verifier("nsi-structures", "cles", [len(d), d["annee"]], [2, 2024], "2024")
a = [1, 2]
b = a
c = a.copy()
b.append(3)
verifier("nsi-structures", "alias", [a, b, c], [[1, 2, 3], [1, 2, 3], [1, 2]], "copy")
effectifs = {}
for mot in ["bleu", "rouge", "bleu", "vert", "rouge", "bleu"]:
    effectifs[mot] = effectifs.get(mot, 0) + 1
verifier("nsi-structures", "histogramme", effectifs, {"bleu": 3, "rouge": 2, "vert": 1}, "'bleu': 3")
table = [{"nom": "Lina", "score": 12}, {"nom": "Noé", "score": 8}, {"nom": "Sam", "score": 15}]
verifier("nsi-structures", "table", [ligne["nom"] for ligne in table if ligne["score"] >= 12], ["Lina", "Sam"], "['Lina', 'Sam']")
a = {"vis": 4, "ecrou": 2}
b = {"vis": 3, "rondelle": 5}
resultat = a.copy()
for cle, valeur in b.items():
    resultat[cle] = resultat.get(cle, 0) + valeur
verifier("nsi-structures", "fusion", [resultat, a], [{"vis": 7, "ecrou": 2, "rondelle": 5}, {"vis": 4, "ecrou": 2}], "'vis':7")
verifier("nsi-boucles-tests", "pas-range", list(range(2, 10, 3)), [2, 5, 8], "2, 5 et 8")
compteur = 7
for i in range(0):
    compteur += 1
verifier("nsi-boucles-tests", "boucle-vide", compteur, 7, "reste 7")
compteur = 0
for x in [0, 4, 6, 7, 9]:
    if x % 3 == 0:
        compteur += 1
verifier("nsi-boucles-tests", "filtre-compteur", compteur, 3, "résultat est 3")
capital, tours = 100, 0
while capital < 250:
    capital *= 2
    tours += 1
verifier("nsi-boucles-tests", "seuil-while", [capital, tours], [400, 2], "tours = 2")
produit = 1
for x in [2, 3, 4]:
    produit *= x
verifier("nsi-boucles-tests", "produit", produit, 24, "24")
verifier("nsi-boucles-tests", "double-boucle", [[i, j] for i in range(4) for j in range(i)], [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]], "six appels")
trace = []


def appel(n):
    trace.append(n)
    if n > 0:
        appel(n-1)
    trace.append(n)


appel(2)
verifier("nsi-t-recursivite", "pile-appels", trace, [2, 1, 0, 0, 1, 2], "2,1,0,0,1,2")


def factorielle(n):
    return 1 if n == 0 else n * factorielle(n-1)


verifier("nsi-t-recursivite", "base-factorielle", factorielle(3), 6, "=6")


def somme(t):
    return 0 if len(t) == 0 else t[0] + somme(t[1:])


verifier("nsi-t-recursivite", "somme-liste", somme([5, -2, 4]), 7, "=7")
pgcd_trace = []


def pgcd(a, b):
    pgcd_trace.append([a, b])
    return a if b == 0 else pgcd(b, a % b)


verifier("nsi-t-recursivite", "pgcd", [pgcd(48, 18), pgcd_trace], [6, [[48, 18], [18, 12], [12, 6], [6, 0]]], "renvoie 6")
appels = []


def fibonacci(n):
    appels.append(n)
    return n if n <= 1 else fibonacci(n-1) + fibonacci(n-2)


fibonacci(4)
verifier("nsi-t-recursivite", "fibonacci-cout", appels.count(2), 2, "deux fois")
t = [3, 2, 1]
for i in range(len(t)-1):
    if t[i] > t[i+1]:
        t[i], t[i+1] = t[i+1], t[i]
verifier("nsi-1-tri", "contre-exemple", t, [2, 1, 3], "[2,1,3]")
verifier("nsi-1-tri", "comparaisons", sum(range(5)), 10, "=10")
verifier("nsi-1-tri", "tri-cle", sorted(["chat", "a", "mer", "de"], key=len), ["a", "de", "mer", "chat"], "['a','de','mer','chat']")
verifier("nsi-1-representation", "capacite", [2**6, 2**6-1, 2**7-1], [64, 63, 127], "2^6=64")
verifier("nsi-1-representation", "poids", [int("01010000", 2), int("01010000", 2) >> 1], [80, 40], "32+8=40")
verifier("nsi-1-representation", "encoder-negatif", format((-5) & 255, "08b"), "11111011", "11111011")
verifier("nsi-1-representation", "addition-retenue", [(12+6), (12+6) & 15], [18, 2], "10010")
bits = (5+4) & 15
verifier("nsi-1-representation", "debordement-signe", [bits, bits-16 if bits & 8 else bits], [9, -7], "-7")

graphe = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C", "E"], "E": ["D"]}
parents = {"A": None}
file = deque(["A"])
while file:
    sommet = file.popleft()
    for voisin in graphe[sommet]:
        if voisin not in parents:
            parents[voisin] = sommet
            file.append(voisin)
chemin = []
sommet = "E"
while sommet is not None:
    chemin.append(sommet)
    sommet = parents[sommet]
verifier("nsi-t-graphes-parcours", "parents", [list(parents), list(reversed(chemin))], [["A", "B", "C", "D", "E"], ["A", "B", "D", "E"]], "A–B–D–E")
matrice = [[0, 1, 0], [1, 0, 1], [0, 1, 0]]
verifier("nsi-t-graphes-parcours", "matrice", sum(map(sum, matrice)) // 2, 2, "deux fois")
arbre = ("A", ("B", None, ("D", None, None)), ("C", ("E", None, None), None))


def suffixe(t):
    return [] if t is None else suffixe(t[1]) + suffixe(t[2]) + [t[0]]


def taille(t):
    return 0 if t is None else 1 + taille(t[1]) + taille(t[2])


verifier("nsi-t-arbres", "suffixe", suffixe(arbre), ["D", "B", "E", "C", "A"], "D,B,E,C,A")
verifier("nsi-t-arbres", "compter-recursif", taille(("A", ("B", None, None), ("C", None, None))), 3, "donne 3")
verifier("nsi-t-arbres", "borne-hauteur", sum(2**niveau for niveau in range(3)), 7, "soit 7")
pret = deque([["A", 4], ["B", 4], ["C", 4]])
creneaux = []
temps = 0
while pret:
    nom, restant = pret.popleft()
    duree = min(restant, 2)
    creneaux.append([nom, temps, temps+duree])
    temps += duree
    if restant > duree:
        pret.append([nom, restant-duree])
verifier("nsi-t-processus", "quantum", creneaux, [["A", 0, 2], ["B", 2, 4], ["C", 4, 6], ["A", 6, 8], ["B", 8, 10], ["C", 10, 12]], "10 à 12")
compteur = 0
lecture_a = compteur
lecture_b = compteur
compteur = lecture_a + 1
compteur = lecture_b + 1
verifier("nsi-t-processus", "course", compteur, 1, "résultat est 1")

# Requêtes et contrainte SQL des corrections, exécutées sur une base vide.
# SQL commun uniquement ; ceci ne remplace pas les tests RLS PostgreSQL.
db = sqlite3.connect(":memory:")
db.executescript("""
PRAGMA foreign_keys=ON;
CREATE TABLE Classes(id INTEGER PRIMARY KEY, libelle TEXT);
INSERT INTO Classes VALUES (3,'A'),(4,'B');
CREATE TABLE Eleves(id INTEGER PRIMARY KEY, nom TEXT, classe_id INTEGER REFERENCES Classes(id));
INSERT INTO Eleves VALUES (1,'Lina',3),(2,'Noé',4);
CREATE TABLE Livres(id INTEGER PRIMARY KEY, titre TEXT, annee INTEGER);
INSERT INTO Livres VALUES (1,'Ancien',2019),(2,'Atlas',2020),(3,'Récits',2024);
CREATE TABLE Emprunts(id INTEGER PRIMARY KEY, livre_id INTEGER);
INSERT INTO Emprunts VALUES (1,8),(2,8),(3,9);
CREATE TABLE Notes(eleve_id INTEGER, score INTEGER);
INSERT INTO Notes VALUES (1,10),(1,14),(2,9);
""")


def requete(q):
    return [list(ligne) for ligne in db.execute(q)]


verifier("nsi-t-sql-relations", "projection", requete("SELECT titre FROM Livres WHERE annee >= 2020 ORDER BY id"), [["Atlas"], ["Récits"]], "WHERE annee >= 2020")
verifier("nsi-t-sql-relations", "jointure", requete("SELECT e.nom,c.libelle FROM Eleves e JOIN Classes c ON e.classe_id=c.id ORDER BY e.id"), [["Lina", "A"], ["Noé", "B"]], "('Lina','A')")
verifier("nsi-t-sql-relations", "distinct", requete("SELECT COUNT(DISTINCT livre_id),COUNT(*) FROM Emprunts"), [[2, 3]], "renvoie 2")
verifier("nsi-t-sql-relations", "agregation", requete("SELECT eleve_id, AVG(score) AS moyenne FROM Notes GROUP BY eleve_id HAVING AVG(score)>=11"), [[1, 12.0]], "(1,12)")
db.execute("DELETE FROM Notes")
db.execute("INSERT INTO Notes VALUES (1,12)")
verifier("nsi-t-sql-relations", "absence-note", requete("SELECT e.id,n.score FROM Eleves e LEFT JOIN Notes n ON n.eleve_id=e.id ORDER BY e.id"), [[1, 12], [2, None]], "(2,NULL)")
try:
    db.execute("INSERT INTO Eleves VALUES (7,'Fictif',7)")
except sqlite3.IntegrityError:
    refuse = True
else:
    refuse = False
verifier("nsi-t-sql-relations", "cle-etrangere", refuse, True, "refusée")
db.close()
print(json.dumps({"moteur": sys.version.split()[0], "sql": sqlite3.sqlite_version,
                  "controles": controles, "reussis": len(controles), "echecs": 0,
                  "limites": ["Échantillon de corrections seulement.", "SQL standard sur SQLite ; les politiques applicatives restent testées sur PostgreSQL."]}, ensure_ascii=False, indent=2))
