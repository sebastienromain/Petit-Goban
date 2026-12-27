# rendre.sh "espèces" "variantes" taille : quatre rendus à la fois
export PY=${PY:-python3}
for e in $1;do for v in $2;do echo $e $v;done;done | xargs -P4 -L1 sh -c "timeout 100 $PY rameaux.py \$0 \$1 $3 > sortie/t-\$0\$1.log 2>&1; grep -a 'Error' sortie/t-\$0\$1.log"
