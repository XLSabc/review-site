// 26　一个偶数怎样拆成两个素数
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
bool prime(int x){
    if(x<2) return false;
    for(int d=2;d<=x/d;++d)
        if(x%d==0) return false;
    return true;
}
void pairsUpTo(int limit){
    for(int n=6;n<=limit;n+=2)
        for(int a=3;a<=n/2;a+=2){
            int b=n-a;
            if(prime(a) && prime(b))
                cout<<n<<"="<<a<<"+"<<b<<endl;
        }
}
int main(){
    pairsUpTo(10);
    return 0;
}
