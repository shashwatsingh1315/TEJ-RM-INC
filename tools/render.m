#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
void waitFor(double sec){[[NSRunLoop currentRunLoop] runUntilDate:[NSDate dateWithTimeIntervalSinceNow:sec]];}
int main(int argc, char **argv) {
@autoreleasepool {
 [NSApplication sharedApplication];
 int w=atoi(argv[1]),h=atoi(argv[2]);
 WebView *v = [[WebView alloc] initWithFrame:NSMakeRect(0,0,w,h) frameName:nil groupName:nil];
 if(argc>6)[v setMediaStyle:@"print"];
 NSString *html=[NSString stringWithContentsOfFile:@(argv[3]) encoding:NSUTF8StringEncoding error:nil];
 html=[html stringByReplacingOccurrencesOfString:@"<head>" withString:@"<head><script>window.errors=[];window.addEventListener('error',e=>errors.push(e.message+' at '+e.lineno))</script>" options:0 range:NSMakeRange(0,100)];
 [[v mainFrame] loadHTMLString:html baseURL:[NSURL fileURLWithPath:[@(argv[3]) stringByStandardizingPath]]];
 waitFor(.2);
 if(argc>5) NSLog(@"js %@",[v stringByEvaluatingJavaScriptFromString:@(argv[5])]);
 waitFor(.15);
 NSLog(@"%@",[v stringByEvaluatingJavaScriptFromString:@"JSON.stringify([errors,innerWidth,innerHeight,document.body.scrollWidth,document.body.innerText.slice(0,105)])"]);
 NSRect r = NSMakeRect(0,0,w,h);
 NSBitmapImageRep *b=[v bitmapImageRepForCachingDisplayInRect:r];
 [v cacheDisplayInRect:r toBitmapImageRep:b];
 [[b representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:@(argv[4]) atomically:YES];
} return 0;}
