#!/bin/sh
# Put Replay.java in an empty directory alongside this script. Requires JDK 17 and curl.
set -eu
for jar in io/github/dhruv1110/jcachex-core/2.0.1/jcachex-core-2.0.1 org/slf4j/slf4j-api/1.7.36/slf4j-api-1.7.36 com/github/ben-manes/caffeine/caffeine/3.2.2/caffeine-3.2.2; do
  file=${jar##*/}.jar
  if [ ! -f "$file" ]; then curl -fsSLo "$file" "https://repo.maven.apache.org/maven2/$jar.jar"; fi
done
javac -cp '*' Replay.java
echo 'library,implementation,reads_per_20,round,million_ops_s,p99_ns,caller_alloc_bytes_op,misses,stale_reads'
for reads in 18 12 4; do
  for name in JCacheX Caffeine ConcurrentHashMap; do
    java -Xms256m -Xmx256m -cp '.:*' Replay "$name" "$reads"
  done
done
