# Plan de la journée

## Correction challenge SC02E01

On va aborder 2 notions :
- la notion d'arguments (ARG)
- les builds multi étapes. (multi stages)

- (bonus) gérer les variables d'environnement dans le docker.compose
	- exemple : gérer le mdp de la BDD en prod, ports, ...
	
## VM Kourou (VPS)	
- reset conseillé (c'est fait pour ça)

- connexion SSH
- installation docker
- Github SSH key

## deploiement sur sur VPS (ici VM kourou)  => on depose tout dans notre VPS et on lance un docker compose
- Variables d'environnement
- lancer les conteneur
- documentations : diagramme de déploiement


# VPS + déploiement

- se connecter à Kourou
- aller à cette URL :
https://kourou.oclock.io/ressources/vm-cloud/
- !!!! pensez à garder cette page ouverte (whitelist)

2 choix :
- créer la VM (peut être long)
- Démarrer la VM

- en attendant, lancez votre téléporteur
- dans terminal
	- copier le lien ssh
		- si warning
			- ssh-keygen -f '/home/student/.ssh/know_hosts' -R 'PSEUDO-server.eddi.cloud'
			- recopier le lien ssh
		- sinon répondre 'yes'

## Mettre à jour la liste des paquets Linux (l'annuaire des paquets)
✅ sudo apt update
- MDP : par-dessus les nuages

## Mettre à jour les packages déjà installés
✅ sudo apt upgrade
- Confirmer l'installation avec Y

## Mettre à jour le Kernel
Si un écran ROSE s'affiche, c'est pour mettre à jour le Kernel d'Ubuntu, donc : 
- Choisir "OK" en appuyant sur la touche ENTER (1re fois)
- Choisir "OK" en appuyant sur la touche ENTER (2e fois)

- Puis je vous propose de redémarrer votre VPS
sudo reboot
On est éjecté de SSH, normal puisque ça redémarre

On attend une petite minute, puis on se reconnecte en SSH
ssh student@PSEUDO-server.eddi.cloud

## Recupération du Repo formateur
==> Objectif : mettre à jour son dépôt perso avec le docker compose que l'on va déployer.

**RETOURNER EN LOCAL** et **OUVRIR votre dépôt** : `SC01234-oquiz-PSEUDOGITHUB`

- Sauvegarder le code de votre branche courante puis retourner sur `master` sur votre dépôt personnel :
  - `git switch master`
- Récupérer mon code : 
  - `git fetch formateur`
  - `git reset --hard formateur/main`
- Push sur GitHub
  - `git push -f`

## Ajouter une clé SSH à notre VPS

[Documentation](https://docs.github.com/fr/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent)

## Générer la clé SSH (⚠️ avec votre e-mail GitHub !)
ssh-keygen -t ed25519 -C <ton_email_github@example.com>
## Nommer la clé SSH :
/home/student/.ssh/oquiz_id_ed25519
puis appuyer sur : ENTER # pour choisir la valeur proposée par défaut
# Choix de la passphrase
ENTER # laisser vide
# Confirmer la passphrase
ENTER # laisse vide

# Où est la clé SSH ? 
ls ~/.ssh

# Celle que je dois fournir à GitHub, c'est la clé publique
cat ~/.ssh/oquiz_id_ed25519.pub

# Ressemble à quelque chose comme (y compris l'e-mail et le ssh-ed25519) : 
# ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIAaVbMTsxJtcayl46reqIeTlUtLlKSHAE4uSZq3iIgWk enzo.testa@oclock.io

# Démarrer l'agent SSH
eval "$(ssh-agent -s)"

# Ajouter la clé privée à l'agent SSH
ssh-add ~/.ssh/oquiz_id_ed25519

## Déclarer notre clé publique auprès du dépôt GitHub à cloner

# Copier la clé depuis le terminal 
cat ~/.ssh/oquiz_id_ed25519.pub

- Se rendre dans son dépôt privé :
  - `SC01234-oquiz-MONPSEUDO` > `Settings` > `Deploy key` > `Add deploy key`
  - ou directement : `https://github.com/O-clock-Athenes/SC01234-oquiz-PSEUDO/settings/keys/new`

- **Title** : `VM Kourou VPS`
  - (peu importe le nom choisi, c'est indicatif)
- **Key** : on colle le contenu de la clé publique
- **Allow write access** : laisser décoché par mesure de sécurité
- `VALIDER`

Se placer dans le dossier de l'utilisateur courant
cd ~

# On peut à présent cloner
git clone <git@github.com:O-clock-Helsinki/SC01234-oquiz-PSEUDO.git>
# On nous demande potentiellement de valider avec "yes"







## Installation de Docker 

[Documentation pour Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

# Add Docker's official GPG key:
sudo apt-get update
sudo apt-get install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc



# Add the repository to Apt sources:
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null


sudo apt-get update

# Installation
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Vérification
docker --version
sudo docker run hello-world



# Pour éviter d'avoir à écrire sudo pour toutes les commandes Docker, on peut ajouter l'utilisateur courant (student / `whoami`) dans le groupe de permissions (Linux) "docker"
sudo usermod -aG docker $USER

# Redémarrer le service docker
sudo systemctl restart docker

# Redémarrer le système
sudo reboot # Patienter une minute que votre téléporteur redémarre

# On attend une bonne minute puis on se re-connecte à notre VPS
ssh student@PSEUDO-server.eddi.cloud

# On teste
docker run hello-world # 🎉 Fonctionne sans avoir besoin de sudo !




## Déploiement

# Se déplacer dans le dossier
cd ~/SC01234-oquiz-PSEUDO

# Créer un fichier `.env.docker` à partir du fichier `.env.docker.example`
cp .env.docker.example .env.docker

# Ouvrir le fichier `.env.docker` avec nano pour le modifier (nano = éditeur de texte dans le terminal)
nano .env.docker

# DATABASE
POSTGRES_USER=oquiz
POSTGRES_PASSWORD=oquizsecure
POSTGRES_DB=oquiz
POSTGRES_LOCAL_PORT=5454
# API
DATABASE_URL=postgres://oquiz:oquizsecure@database:5432/oquiz
API_LOCAL_PORT=3001
# CLIENT

**lechemin de la machine VPS Kourou** + **:3001/api**

VITE_API_BASE_URL=http://PSEUDO-server.eddi.cloud:3001/api
CLIENT_LOCAL_PORT=8000
# ADMINER
ADMINER_LOCAL_PORT=8080


## sauvegarde du fichier

Puis on sauvegarde : 
- `CTRL + S`

Puis on quitte nano : 
- `CTRL + X` 




## lancer l'application


Il est temps de lancer l'application : 
- `docker compose -p oquiz -f docker-compose.yml --env-file=.env.docker up -d`

Pour éteindre les services : 
- `docker compose -p oquiz down` 

Si on modifie les variables d'environnement du client : 
- `docker rmi oquiz-client`
- (comme ça le `compose up` sera obligé de re-créer l'image !)

Pour relancer les services en forçant un nouveau build : 
- `docker compose -p oquiz -f docker-compose.yml --env-file=.env.docker up -d --build`

