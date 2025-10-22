using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MyCouch;
using StackExchange.Redis;
using Newtonsoft.Json;

class Program
{
    //Importing needed variables from libaries
    private static ConnectionMultiplexer redis;
    private static StackExchange.Redis.IDatabase cache;
    private static MyCouchClient couchClient;

    static async Task Main(string[] args)
    {
        // Connecting to redis 
        redis = await ConnectionMultiplexer.ConnectAsync("localhost");
        cache = redis.GetDatabase();

        // Connecting to couchDB using the mycouch client 
        couchClient = new MyCouchClient("http://admin:admin@localhost:5984/", "kaggle_dataset");

        // choosing which doc to fetch by its id
        var selectedDoc = "09507fd9616ca76d4a2e9728e3002fec";

        var doc = await GetDocumentWithCacheAsync(selectedDoc);
        Console.WriteLine($"\nSingle document: {JsonConvert.SerializeObject(doc)}");


    }


    static async Task<dynamic> GetDocumentWithCacheAsync(string selectedDoc)
    {
        string cacheKey = $"couchdb:doc:{selectedDoc}";

        // Check if in redis cache first
        var cached = await cache.StringGetAsync(cacheKey);
        if (!cached.IsNullOrEmpty)
        {
            Console.WriteLine("Cache hit (document)");
            return JsonConvert.DeserializeObject<dynamic>(cached);
        }

        // document not in cache fetching from couchDB instead
        Console.WriteLine("Cache miss (document), fetching from CouchDB...");

        // Fetch from CouchDB
        var response = await couchClient.Documents.GetAsync(selectedDoc);
        if (!response.IsSuccess)
            throw new Exception($"CouchDB error: {response.Reason}");

        var doc = JsonConvert.DeserializeObject<dynamic>(response.Content);

        // Store in Redis for 60 seconds
        await cache.StringSetAsync(cacheKey, response.Content, TimeSpan.FromSeconds(60));
        return doc;
    }

}
