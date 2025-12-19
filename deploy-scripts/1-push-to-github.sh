#!/bin/bash

# Script para subir el código a GitHub
# Ejecutar desde la raíz del proyecto: bash deploy-scripts/1-push-to-github.sh

echo "=================================="
echo "🚀 VINCULO PROFUNDO - Push to GitHub"
echo "=================================="
echo ""

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
  echo "❌ Error: No estás en el directorio del proyecto"
  echo "Por favor, ejecuta: cd /c/Users/samue/OneDrive/Escritorio/blog_web_html/vinculo-profundo"
  exit 1
fi

# Verificar configuración de Git
echo "✓ Git configurado como: Samuel_Martins (samuelmartins2023@gmail.com)"
echo ""

# Pedir username de GitHub
echo "Por favor, ingresa tu USERNAME de GitHub:"
echo "(Ejemplo: si tu perfil es github.com/samuel123, ingresa: samuel123)"
read -p "GitHub username: " GITHUB_USER

if [ -z "$GITHUB_USER" ]; then
  echo "❌ Error: Username de GitHub es requerido"
  exit 1
fi

echo ""
echo "📦 Configurando repositorio remoto..."

# Verificar si ya existe un remote
if git remote | grep -q origin; then
  echo "⚠️  Ya existe un remote 'origin'. Eliminándolo..."
  git remote remove origin
fi

# Añadir remote
git remote add origin "https://github.com/$GITHUB_USER/vinculo-profundo.git"

echo "✓ Remote configurado: https://github.com/$GITHUB_USER/vinculo-profundo.git"
echo ""

# Renombrar branch a main
echo "🔄 Renombrando branch a 'main'..."
git branch -M main
echo "✓ Branch renombrado"
echo ""

# Mostrar instrucciones
echo "=================================="
echo "📋 INSTRUCCIONES:"
echo "=================================="
echo ""
echo "1. Ve a: https://github.com/new"
echo "2. Repository name: vinculo-profundo"
echo "3. Description: SaaS de reflexión personal con Stripe y Firebase"
echo "4. Visibility: Private o Public (tu elección)"
echo "5. NO marques ninguna opción de 'Initialize'"
echo "6. Clic en 'Create repository'"
echo ""
echo "Una vez creado el repositorio en GitHub, presiona ENTER para continuar..."
read -p ""

echo ""
echo "🚀 Subiendo código a GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
  echo ""
  echo "=================================="
  echo "✅ ¡ÉXITO! Código subido a GitHub"
  echo "=================================="
  echo ""
  echo "🔗 Tu repositorio: https://github.com/$GITHUB_USER/vinculo-profundo"
  echo ""
  echo "📋 Próximo paso: Deploy en Vercel"
  echo "   Ejecuta: bash deploy-scripts/2-deploy-vercel-instructions.sh"
  echo ""
else
  echo ""
  echo "=================================="
  echo "❌ Error al subir código"
  echo "=================================="
  echo ""
  echo "Posibles soluciones:"
  echo "1. Verifica que creaste el repositorio en GitHub"
  echo "2. Verifica que el username '$GITHUB_USER' es correcto"
  echo "3. Si tienes 2FA, usa un Personal Access Token:"
  echo "   - Ve a: https://github.com/settings/tokens"
  echo "   - Genera un token con permisos 'repo'"
  echo "   - Usa el token como password al hacer push"
  echo ""
fi
