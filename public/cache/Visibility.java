// Compile after run.sh downloads the dependencies. Run with java -cp '.:*' Visibility
import io.github.dhruv1110.jcachex.JCacheXBuilder;
import io.github.dhruv1110.jcachex.profiles.ProfileName;

class Visibility {
    public static void main(String[] args) throws InterruptedException {
        System.out.println("profile,stats,first,removed,immediate,after_150ms");
        for (var profile : new ProfileName[]{
                ProfileName.READ_HEAVY, ProfileName.DEFAULT, ProfileName.WRITE_HEAVY}) {
            for (boolean stats : new boolean[]{false, true}) {
                var cache = JCacheXBuilder.<String,String>fromProfile(profile)
                    .maximumSize(1000L).recordStats(stats).build();
                cache.put("menu", "Soup");
                String first = cache.get("menu");
                if (stats) cache.stats().hitRate();
                String removed = cache.remove("menu");
                String after = cache.get("menu");
                Thread.sleep(150);
                System.out.printf("%s,%s,%s,%s,%s,%s%n",
                    profile, stats, first, removed, after, cache.get("menu"));
            }
        }
    }
}
