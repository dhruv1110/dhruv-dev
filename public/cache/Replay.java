// OpenJDK 17. See run.sh for dependencies. Each invocation measures one mix in a fresh JVM.
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.dhruv1110.jcachex.JCacheXBuilder;
import io.github.dhruv1110.jcachex.profiles.WorkloadCharacteristics;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.*;
import java.lang.management.ManagementFactory;

class Replay {
    static final int N = 200_000;
    static final Integer[] keys = new Integer[512], values = new Integer[1024];
    static final int[] indices = new int[N];
    static final boolean[] read = new boolean[N];
    static final long[] times = new long[N];
    static final com.sun.management.ThreadMXBean threads =
        (com.sun.management.ThreadMXBean)ManagementFactory.getThreadMXBean();
    static Function<Integer,Integer> get;
    static BiConsumer<Integer,Integer> put;

    public static void main(String[] args) {
        int reads = Integer.parseInt(args[1]);
        String impl;
        switch (args[0]) {
            case "JCacheX" -> {
                var traffic = WorkloadCharacteristics.builder().readToWriteRatio(reads / (20.0-reads)).build();
                var cache = JCacheXBuilder.<Integer,Integer>withSmartDefaults()
                    .workloadCharacteristics(traffic).maximumSize(1000L).build();
                get = cache::get;
                put = cache::put;
                impl = cache.getClass().getSimpleName();
            }
            case "Caffeine" -> {
                var cache = Caffeine.newBuilder().maximumSize(1000L).<Integer,Integer>build();
                get = cache::getIfPresent;
                put = cache::put;
                impl = cache.getClass().getSimpleName();
            }
            case "ConcurrentHashMap" -> {
                var map = new ConcurrentHashMap<Integer,Integer>();
                get = map::get;
                put = map::put;
                impl = map.getClass().getSimpleName();
            }
            default -> throw new IllegalArgumentException();
        }
        for (int i=0; i<values.length; i++) values[i]=i;
        for (int i=0; i<keys.length; i++) {
            keys[i]=i;
            put.accept(keys[i],values[i]);
        }
        Random rng = new Random(42);
        for (int i=0; i<N; i++) {
            indices[i] = rng.nextInt(keys.length);
            read[i] = i%20 < reads;
        }
        for(int i=N-1;i>0;i--) {
            int j=rng.nextInt(i+1);
            boolean temp=read[i]; read[i]=read[j]; read[j]=temp;
        }
        Integer[] expected = keys.clone();
        for(int round=-5;round<5;round++) {
            int stale=0, misses=0;
            long allocated = threads.getCurrentThreadAllocatedBytes();
            long start=System.nanoTime();
            for(int i=0;i<N;i++) {
                int k=indices[i];
                Integer key=keys[k], value=values[i%values.length];
                long t=System.nanoTime();
                if (read[i]) {
                    Integer actual=get.apply(key);
                    times[i]=System.nanoTime()-t;
                    if (actual==null) misses++;
                    else if (!actual.equals(expected[k])) stale++;
                } else {
                    put.accept(key,value);
                    times[i]=System.nanoTime()-t;
                    expected[k]=value;
                }
            }
            long elapsed=System.nanoTime()-start;
            long bytes=threads.getCurrentThreadAllocatedBytes()-allocated;
            Arrays.sort(times);
            if(round>=0) System.out.printf(Locale.ROOT,"%s,%s,%d,%d,%.3f,%d,%.2f,%d,%d%n",
                args[0],impl,reads,round+1,N*1000.0/elapsed,times[N*99/100-1],bytes/(double)N,misses,stale);
        }
    }
}
